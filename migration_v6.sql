-- Ionaura migration v6: three account types (student, teacher, school), approvals, school-email rules
-- Teachers and schools must use a school email (no Gmail, Hotmail, ...), and need approval.
-- Students may use any email, but only enter a class after their teacher approves them.

-- 1. roles and new profile columns
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student','teacher','school'));
alter table public.profiles add column if not exists school_id uuid;
alter table public.profiles add column if not exists pending_class_id uuid references public.classes(id) on delete set null;
alter table public.profiles add column if not exists requested_at timestamptz;

-- 2. the owner of Ionaura (approves schools, and teachers whose school is not on Ionaura yet)
create table if not exists public.app_owners (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.app_owners enable row level security;
insert into public.app_owners(user_id) values ('ca252cf2-b7f9-44be-a4d7-e86bf4260f65') on conflict do nothing;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_owners where user_id = auth.uid());
$$;

-- 3. schools
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  domains text[] not null,
  country text check (char_length(country) <= 60),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  students_school_email_only boolean not null default false,
  admin_name text,
  admin_email text,
  created_at timestamptz not null default now()
);
alter table public.profiles drop constraint if exists profiles_school_fk;
alter table public.profiles add constraint profiles_school_fk foreign key (school_id) references public.schools(id) on delete set null;
alter table public.schools enable row level security;

-- 4. teacher requests
create table if not exists public.teacher_requests (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  school_id uuid references public.schools(id) on delete set null,
  school_name text check (char_length(school_name) <= 120),
  full_name text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid
);
alter table public.teacher_requests enable row level security;

-- 5. helpers
create or replace function public.email_domain(e text) returns text
language sql immutable as $$ select lower(split_part(coalesce(e,''), '@', 2)); $$;
create or replace function public.is_generic_domain(d text) returns boolean
language sql immutable as $$
  select d = '' or d !~ '\.' or d ~ '^(gmail|googlemail|hotmail|outlook|live|msn|passport|yahoo|ymail|rocketmail|icloud|me|mac|aol|aim|proton|protonmail|pm|tutanota|tuta|gmx|mail|email|inbox|yandex|zoho|sapo|iol|clix|netcabo|vodafone|meo|nos|telepac|hey|fastmail|qq|163|126|sina|naver|daum|web|t-online|freenet|orange|free|sfr|laposte|wanadoo|libero|virgilio|tiscali|btinternet|sky|virginmedia|comcast|att|verizon|bellsouth|cox|charter|rediffmail|mailinator|guerrillamail|tempmail|10minutemail|yopmail)\.';
$$;
create or replace function public.my_email() returns text
language sql stable security definer set search_path = public, auth as $$
  select lower(email) from auth.users where id = auth.uid();
$$;
create or replace function public.school_admin_of() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.schools where admin_id = auth.uid() and status = 'approved' limit 1;
$$;

-- 6. role / class / school can only change through the functions below
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') and current_setting('triad.approving', true) is distinct from 'yes' then
    if new.role is distinct from old.role then raise exception 'Not allowed to change role'; end if;
    if new.school_id is distinct from old.school_id then raise exception 'Not allowed to change school'; end if;
    if (new.class_id is distinct from old.class_id or new.pending_class_id is distinct from old.pending_class_id)
       and current_setting('triad.joining', true) is distinct from 'yes' then
      raise exception 'Use a join code to change class';
    end if;
  end if;
  return new;
end; $$;

-- 7. joining a class is now a request the teacher approves
create or replace function public.join_class(code text) returns text
language plpgsql security definer set search_path = public as $$
declare c public.classes; s public.schools; me public.profiles; d text := public.email_domain(public.my_email());
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  select * into me from public.profiles where id = auth.uid();
  if me.role <> 'student' then raise exception 'Only student accounts join classes'; end if;
  if exists (select 1 from public.schools where admin_id = auth.uid() and status <> 'rejected') or exists (select 1 from public.teacher_requests where user_id = auth.uid() and status = 'pending') then
    raise exception 'This account is waiting to be approved as a teacher or school, so it cannot join a class'; end if;
  select * into c from public.classes where upper(join_code) = upper(trim(code));
  if c.id is null then raise exception 'That class code was not found'; end if;
  if me.class_id = c.id then return c.name; end if;
  select s2.* into s from public.schools s2 join public.profiles t on t.school_id = s2.id where t.id = c.teacher_id and s2.status = 'approved';
  if s.id is not null and s.students_school_email_only and not (d = any(s.domains)) then
    raise exception 'This school only allows student accounts with a school email (%). Please sign up with your school email.', array_to_string(s.domains, ', ');
  end if;
  perform set_config('triad.joining', 'yes', true);
  update public.profiles set pending_class_id = c.id, requested_at = now() where id = auth.uid();
  return c.name;
end; $$;

create or replace function public.decide_student(student uuid, approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = student;
  if p.pending_class_id is null or not coalesce(public.teaches(p.pending_class_id), false) then raise exception 'Not allowed'; end if;
  perform set_config('triad.joining', 'yes', true);
  if approve then update public.profiles set class_id = pending_class_id, pending_class_id = null where id = student;
  else update public.profiles set pending_class_id = null where id = student; end if;
end; $$;

create or replace function public.remove_student(student uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.teaches_student(student), false) then raise exception 'Not allowed'; end if;
  perform set_config('triad.joining', 'yes', true);
  update public.profiles set class_id = null where id = student;
end; $$;

drop policy if exists profiles_pending_read on public.profiles;
create policy profiles_pending_read on public.profiles for select to authenticated
  using (pending_class_id is not null and public.teaches(pending_class_id));

-- 8. teacher accounts
create or replace function public.request_teacher(school_name text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := public.my_email(); d text := public.email_domain(public.my_email()); sid uuid;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  if (select role from public.profiles where id = auth.uid()) <> 'student' then raise exception 'This account is already a teacher or school account'; end if;
  if (select class_id from public.profiles where id = auth.uid()) is not null then raise exception 'Student accounts in a class cannot become teachers. Make a new account with your school email.'; end if;
  if public.is_generic_domain(d) then raise exception 'Teacher accounts need a school email address, not %', d; end if;
  select id into sid from public.schools where status = 'approved' and d = any(domains) limit 1;
  insert into public.teacher_requests(user_id, email, school_id, school_name, full_name, status)
    values (auth.uid(), e, sid, left(coalesce(school_name,''),120), (select full_name from public.profiles where id = auth.uid()), 'pending')
    on conflict (user_id) do update set school_id = excluded.school_id, school_name = excluded.school_name, full_name = excluded.full_name, status = 'pending', created_at = now();
  return case when sid is null then 'owner' else 'school' end;
end; $$;

create or replace function public.decide_teacher(teacher uuid, approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r public.teacher_requests; mys uuid := public.school_admin_of();
begin
  select * into r from public.teacher_requests where user_id = teacher;
  if r.user_id is null then raise exception 'Request not found'; end if;
  if not coalesce(public.is_owner() or (mys is not null and (coalesce(r.school_id = mys, false) or public.email_domain(r.email) = any(coalesce((select s2.domains from public.schools s2 where s2.id = mys), '{}'::text[])))), false) then
    raise exception 'Not allowed'; end if;
  update public.teacher_requests set status = case when approve then 'approved' else 'rejected' end, decided_at = now(), decided_by = auth.uid(),
    school_id = coalesce(r.school_id, mys) where user_id = teacher;
  if approve then
    perform set_config('triad.approving', 'yes', true);
    update public.profiles set role = 'teacher', school_id = coalesce(r.school_id, mys) where id = teacher;
  end if;
end; $$;

create or replace function public.remove_teacher(teacher uuid) returns void
language plpgsql security definer set search_path = public as $$
declare mys uuid := public.school_admin_of();
begin
  if not coalesce(public.is_owner() or (mys is not null and coalesce((select school_id from public.profiles where id = teacher) = mys, false)), false) then raise exception 'Not allowed'; end if;
  perform set_config('triad.approving', 'yes', true);
  update public.profiles set role = 'student', school_id = null where id = teacher;
  update public.teacher_requests set status = 'rejected', decided_at = now(), decided_by = auth.uid() where user_id = teacher;
end; $$;

drop policy if exists treq_read on public.teacher_requests;
create policy treq_read on public.teacher_requests for select to authenticated
  using (user_id = auth.uid() or public.is_owner()
    or (public.school_admin_of() is not null and (school_id = public.school_admin_of()
        or public.email_domain(email) = any(coalesce((select s2.domains from public.schools s2 where s2.id = public.school_admin_of()), '{}'::text[])))));

-- 9. school accounts
create or replace function public.register_school(sname text, sdomains text[], scountry text) returns uuid
language plpgsql security definer set search_path = public as $$
declare d text := public.email_domain(public.my_email()); ds text[]; sid uuid;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  if (select role from public.profiles where id = auth.uid()) <> 'student' or (select class_id from public.profiles where id = auth.uid()) is not null then
    raise exception 'Use a new account for the school'; end if;
  if public.is_generic_domain(d) then raise exception 'School accounts need a school email address, not %', d; end if;
  select array_agg(distinct x) into ds from (select lower(trim(both ' @' from y)) x from unnest(coalesce(sdomains,'{}') || array[d]) y) z where x <> '' and not public.is_generic_domain(x);
  if exists (select 1 from public.schools where status <> 'rejected' and domains && ds and admin_id <> auth.uid()) then
    raise exception 'A school with this email domain is already on Ionaura. Ask its administrator to add you.'; end if;
  insert into public.schools(name, domains, country, admin_id, admin_name, admin_email) values (left(sname,120), ds, left(scountry,60), auth.uid(), (select full_name from public.profiles where id = auth.uid()), public.my_email()) returning id into sid;
  return sid;
end; $$;

create or replace function public.decide_school(sid uuid, approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare s public.schools;
begin
  if not public.is_owner() then raise exception 'Not allowed'; end if;
  select * into s from public.schools where id = sid;
  update public.schools set status = case when approve then 'approved' else 'rejected' end where id = sid;
  perform set_config('triad.approving', 'yes', true);
  if approve then
    update public.profiles set role = 'school', school_id = sid where id = s.admin_id;
    -- teachers already waiting with this school's domain now belong to it
    update public.teacher_requests set school_id = sid where status = 'pending' and school_id is null and public.email_domain(email) = any(s.domains);
  else
    update public.profiles set school_id = null where id = s.admin_id and role = 'student';
  end if;
end; $$;

create or replace function public.set_school_setting(only_school_emails boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.schools set students_school_email_only = only_school_emails where id = public.school_admin_of();
  if not found then raise exception 'Not allowed'; end if;
end; $$;

drop policy if exists schools_read on public.schools;
create policy schools_read on public.schools for select to authenticated
  using (admin_id = auth.uid() or public.is_owner() or id = (select school_id from public.profiles where id = auth.uid()));

-- the owner can read teachers' names and emails in requests; schools read their teachers
drop policy if exists profiles_school_read on public.profiles;
create policy profiles_school_read on public.profiles for select to authenticated
  using ((public.school_admin_of() is not null and school_id = public.school_admin_of()) or public.is_owner() and role in ('teacher','school'));

-- 10. school administrators see their school's classes and results read-only (same as a head of department)
create or replace function public.oversees_teacher(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.departments d where d.head_id = auth.uid()
    and (tid = auth.uid() or exists (select 1 from public.department_members m where m.department_id = d.id and m.teacher_id = tid)))
  or exists (select 1 from public.schools s join public.profiles t on t.school_id = s.id
    where s.admin_id = auth.uid() and s.status = 'approved' and t.id = tid and t.role = 'teacher');
$$;

-- 11. only teachers may run teacher-only actions; make sure classes can only be created by teachers
-- (is_teacher() already checks role = 'teacher'; school accounts are not teachers)


-- 13. sign-up form choice (student / teacher / school) is stored in the account's metadata;
--     a teacher or school sign-up creates a request that must be approved. Never blocks sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare d text := public.email_domain(new.email); w text := new.raw_user_meta_data->>'want';
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', ''), 80))
  on conflict (id) do nothing;
  begin
    if w = 'teacher' and not public.is_generic_domain(d) then
      insert into public.teacher_requests(user_id, email, school_id, school_name, full_name)
      values (new.id, lower(new.email), (select id from public.schools where status = 'approved' and d = any(domains) limit 1),
              left(coalesce(new.raw_user_meta_data->>'school_name',''),120), left(coalesce(new.raw_user_meta_data->>'full_name',''),80))
      on conflict (user_id) do nothing;
    elsif w = 'school' and not public.is_generic_domain(d)
          and not exists (select 1 from public.schools where status <> 'rejected' and d = any(domains)) then
      insert into public.schools(name, domains, country, admin_id, admin_name, admin_email)
      values (left(coalesce(nullif(new.raw_user_meta_data->>'school_name',''),'School'),120), array[d],
              left(coalesce(new.raw_user_meta_data->>'country',''),60), new.id,
              left(coalesce(new.raw_user_meta_data->>'full_name',''),80), lower(new.email));
    end if;
  exception when others then null;
  end;
  return new;
end; $$;

-- a student waiting for approval can see the name of the class they asked to join
drop policy if exists classes_pending_read on public.classes;
create policy classes_pending_read on public.classes for select to authenticated
  using (id = (select pending_class_id from public.profiles where id = auth.uid()));

-- 12. access
grant select on public.schools, public.teacher_requests to authenticated;
revoke all on public.schools, public.teacher_requests, public.app_owners from anon;
revoke all on public.app_owners from authenticated;
do $$ declare f text; begin
  foreach f in array array['public.is_owner()','public.my_email()','public.school_admin_of()','public.join_class(text)','public.decide_student(uuid,boolean)','public.remove_student(uuid)','public.request_teacher(text)','public.decide_teacher(uuid,boolean)','public.remove_teacher(uuid)','public.register_school(text,text[],text)','public.decide_school(uuid,boolean)','public.set_school_setting(boolean)','public.oversees_teacher(uuid)'] loop
    execute 'revoke all on function '||f||' from public, anon';
    execute 'grant execute on function '||f||' to authenticated';
  end loop; end $$;
notify pgrst, 'reload schema';
