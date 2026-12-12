-- Ionaura: database setup for Supabase
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Run it once.

-- ---------- tables ----------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  join_code text not null unique,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  role text not null default 'student' check (role in ('student','teacher')),
  class_id uuid references public.classes(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  chapter text not null check (char_length(chapter) <= 20),
  question_id text not null check (char_length(question_id) <= 40),
  got smallint not null check (got >= 0 and got <= 50),
  out_of smallint not null check (out_of >= 1 and out_of <= 50),
  first_try boolean not null default true,
  mode text not null default 'practice' check (mode in ('practice','exam','homework')),
  homework_id uuid,
  answer jsonb,
  teacher_got smallint check (teacher_got >= 0 and teacher_got <= 50),
  created_at timestamptz not null default now()
);
create index if not exists attempts_user_time on public.attempts (user_id, created_at desc);
create index if not exists attempts_homework on public.attempts (homework_id);

create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  chapter text not null,
  question_ids text[] not null check (cardinality(question_ids) between 1 and 80),
  due_at timestamptz,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  homework_id uuid not null references public.homework(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  score smallint not null check (score >= 0),
  total smallint not null check (total >= 1),
  submitted_at timestamptz not null default now(),
  unique (homework_id, user_id)
);

-- ---------- helper functions ----------
create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher');
$$;

create or replace function public.my_class() returns uuid
language sql stable security definer set search_path = public as $$
  select class_id from public.profiles where id = auth.uid();
$$;

create or replace function public.teaches(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes where id = cid and teacher_id = auth.uid());
$$;

create or replace function public.teaches_student(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p join public.classes c on c.id = p.class_id
    where p.id = uid and c.teacher_id = auth.uid());
$$;

-- New sign-ups get a student profile automatically
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', ''), 80))
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Students can never make themselves teachers or move class directly
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') then
    if new.role is distinct from old.role then raise exception 'Not allowed to change role'; end if;
    if new.class_id is distinct from old.class_id and current_setting('triad.joining', true) is distinct from 'yes' then
      raise exception 'Use a join code to change class';
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

-- Join a class with its code
create or replace function public.join_class(code text) returns text
language plpgsql security definer set search_path = public as $$
declare cid uuid; cname text;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  select id, name into cid, cname from public.classes where upper(join_code) = upper(trim(code));
  if cid is null then raise exception 'That class code was not found'; end if;
  perform set_config('triad.joining', 'yes', true);
  update public.profiles set class_id = cid where id = auth.uid();
  return cname;
end; $$;

-- Teachers can correct a mark on a written answer
drop function if exists public.set_teacher_mark(bigint, smallint);
create or replace function public.set_teacher_mark(attempt_id bigint, mark int) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.attempts a set teacher_got = least(greatest(mark, 0), a.out_of)
  where a.id = attempt_id and public.teaches_student(a.user_id);
  if not found then raise exception 'Not allowed'; end if;
end; $$;

-- ---------- row-level security ----------
alter table public.classes enable row level security;
alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
alter table public.homework enable row level security;
alter table public.submissions enable row level security;

drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes for select to authenticated
  using (teacher_id = auth.uid() or id = public.my_class());
drop policy if exists classes_insert on public.classes;
create policy classes_insert on public.classes for insert to authenticated
  with check (teacher_id = auth.uid() and public.is_teacher());
drop policy if exists classes_update on public.classes;
create policy classes_update on public.classes for update to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
drop policy if exists classes_delete on public.classes;
create policy classes_delete on public.classes for delete to authenticated
  using (teacher_id = auth.uid());

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.teaches_student(id));
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists attempts_read on public.attempts;
create policy attempts_read on public.attempts for select to authenticated
  using (user_id = auth.uid() or public.teaches_student(user_id));
drop policy if exists attempts_insert on public.attempts;
create policy attempts_insert on public.attempts for insert to authenticated
  with check (user_id = auth.uid() and teacher_got is null and got <= out_of);

drop policy if exists homework_read on public.homework;
create policy homework_read on public.homework for select to authenticated
  using (class_id = public.my_class() or public.teaches(class_id));
drop policy if exists homework_write on public.homework;
create policy homework_write on public.homework for insert to authenticated
  with check (public.teaches(class_id) and created_by = auth.uid());
drop policy if exists homework_update on public.homework;
create policy homework_update on public.homework for update to authenticated
  using (public.teaches(class_id)) with check (public.teaches(class_id));
drop policy if exists homework_delete on public.homework;
create policy homework_delete on public.homework for delete to authenticated
  using (public.teaches(class_id));

drop policy if exists submissions_read on public.submissions;
create policy submissions_read on public.submissions for select to authenticated
  using (user_id = auth.uid() or public.teaches_student(user_id));
drop policy if exists submissions_insert on public.submissions;
create policy submissions_insert on public.submissions for insert to authenticated
  with check (user_id = auth.uid() and score <= total and exists (
    select 1 from public.homework h where h.id = homework_id and h.class_id = public.my_class()));

grant execute on function public.join_class(text) to authenticated;
grant execute on function public.set_teacher_mark(bigint, int) to authenticated;

-- ---------- totals for the teacher dashboard ----------
create or replace view public.student_totals with (security_invoker = on) as
  select user_id,
         count(*)::int as answered,
         coalesce(sum(case when first_try then got * 5 + case when got = out_of then 5 else 0 end else 0 end), 0)::int as xp,
         max(created_at) as last_active
  from public.attempts group by user_id;
grant select on public.student_totals to authenticated;

-- ---------- table permissions (rows are still limited by the security rules above) ----------
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.classes to authenticated;
grant select, insert on public.attempts to authenticated;
grant select, insert, update, delete on public.homework to authenticated;
grant select, insert on public.submissions to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_teacher(), public.my_class(), public.teaches(uuid), public.teaches_student(uuid) to authenticated;

-- ---------- class aura leaderboard (this week; first name + surname initial; only classmates and the teacher) ----------
create or replace function public.class_leaderboard(cid uuid default null)
returns table(display_name text, aura int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with c as (select coalesce(cid, public.my_class()) as id)
  select split_part(trim(p.full_name), ' ', 1)
         || case when position(' ' in trim(p.full_name)) > 0
                 and regexp_replace(split_part(trim(p.full_name), ' ', 2), '[^[:alpha:]]', '', 'g') <> ''
                 then ' ' || upper(left(regexp_replace(split_part(trim(p.full_name), ' ', 2), '[^[:alpha:]]', '', 'g'), 1)) || '.' else '' end,
         coalesce(sum(case when a.first_try then a.got * 5 + case when a.got = a.out_of then 5 else 0 end else 0 end), 0)::int,
         p.id = auth.uid()
  from c
  join public.profiles p on p.class_id = c.id and p.role = 'student'
  left join public.attempts a on a.user_id = p.id and a.created_at >= date_trunc('week', now())
  where c.id is not null and (c.id = public.my_class() or public.teaches(c.id))
  group by p.id, p.full_name
  order by 2 desc, 1
  limit 100;
$$;
grant execute on function public.class_leaderboard(uuid) to authenticated;
