-- Ionaura migration v17: parent accounts (linked by a code from the child) and safe messaging.
-- Messaging rules: teachers message their students and those students' parents and post class announcements;
-- students and parents message only their (child's) teachers; no student-to-student messages;
-- the school can read messages of its teachers; every message can be reported.

-- ===== parents =====
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student','teacher','school','parent'));

create table if not exists public.parent_links (
  parent_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (parent_id, student_id)
);
alter table public.parent_links enable row level security;

create table if not exists public.parent_codes (
  student_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);
alter table public.parent_codes enable row level security;

create or replace function public.is_parent_of(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.parent_links where parent_id = auth.uid() and student_id = sid);
$$;
create or replace function public.parent_of_class(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.parent_links l join public.profiles p on p.id = l.student_id
                 where l.parent_id = auth.uid() and p.class_id = cid);
$$;
-- teacher (main or co-teacher) of a class that the given student is in
create or replace function public.teaches_child_of_me(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.parent_links l join public.profiles p on p.id = l.student_id
                 join public.classes c on c.id = p.class_id
                 where l.parent_id = auth.uid()
                   and (c.teacher_id = tid or exists (select 1 from public.class_teachers ct where ct.class_id = c.id and ct.teacher_id = tid)));
$$;

-- a student's own link code (made on first request); pass renew = true to make a new one
create or replace function public.my_parent_code(renew boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if (select role from public.profiles where id = auth.uid()) <> 'student' then raise exception 'Only students have a parent code'; end if;
  if renew then delete from public.parent_codes where student_id = auth.uid(); end if;
  select code into c from public.parent_codes where student_id = auth.uid();
  if c is null then
    loop
      c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
      exit when length(c) = 8 and not exists (select 1 from public.parent_codes where code = c);
    end loop;
    insert into public.parent_codes(student_id, code) values (auth.uid(), c);
  end if;
  return c;
end $$;

create or replace function public.link_child(code text) returns text
language plpgsql security definer set search_path = public as $$
declare s uuid; nm text;
begin
  if (select role from public.profiles where id = auth.uid()) <> 'parent' then raise exception 'Only parent accounts can link a child'; end if;
  select student_id into s from public.parent_codes where parent_codes.code = upper(trim(link_child.code));
  if s is null then raise exception 'That code was not found. Ask your child for the code on their Ionaura "Me" page.'; end if;
  if (select count(*) from public.parent_links where parent_id = auth.uid()) >= 6 then raise exception 'You can link up to 6 children'; end if;
  if (select count(*) from public.parent_links where student_id = s) >= 4 and not public.is_parent_of(s) then raise exception 'This student already has 4 parents linked'; end if;
  insert into public.parent_links(parent_id, student_id) values (auth.uid(), s) on conflict do nothing;
  select full_name into nm from public.profiles where id = s;
  return split_part(trim(nm), ' ', 1);
end $$;

drop policy if exists pl_read on public.parent_links;
create policy pl_read on public.parent_links for select to authenticated
  using (parent_id = auth.uid() or student_id = auth.uid() or public.teaches_student(student_id));
drop policy if exists pl_delete on public.parent_links;
create policy pl_delete on public.parent_links for delete to authenticated
  using (parent_id = auth.uid() or student_id = auth.uid());

-- what a parent may read about their child
drop policy if exists profiles_parent_read on public.profiles;
create policy profiles_parent_read on public.profiles for select to authenticated
  using (public.is_parent_of(id) or (role = 'teacher' and public.teaches_child_of_me(id)));
drop policy if exists profiles_teacher_parent_read on public.profiles;
create policy profiles_teacher_parent_read on public.profiles for select to authenticated
  using (role = 'parent' and exists (select 1 from public.parent_links l where l.parent_id = profiles.id and public.teaches_student(l.student_id)));
drop policy if exists attempts_parent_read on public.attempts;
create policy attempts_parent_read on public.attempts for select to authenticated using (public.is_parent_of(user_id));
drop policy if exists homework_parent_read on public.homework;
create policy homework_parent_read on public.homework for select to authenticated using (public.parent_of_class(class_id));
drop policy if exists submissions_parent_read on public.submissions;
create policy submissions_parent_read on public.submissions for select to authenticated using (public.is_parent_of(user_id));
drop policy if exists classes_parent_read on public.classes;
create policy classes_parent_read on public.classes for select to authenticated using (public.parent_of_class(id));
drop policy if exists materials_parent_read on public.materials;

create or replace function public.child_results(sid uuid)
returns table (title text, kind text, held_on date, questions jsonb, boundaries jsonb, marks jsonb, total numeric, absent boolean)
language sql stable security definer set search_path = public as $$
  select a.title, a.kind, a.held_on, a.questions, a.boundaries, r.marks, r.total, r.absent
  from public.assessment_results r join public.assessments a on a.id = r.assessment_id
  where r.student_id = sid and public.is_parent_of(sid) and a.released
  order by a.held_on desc nulls last;
$$;

-- new parent accounts: role from sign-up, optional link code
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare d text := public.email_domain(new.email); w text := new.raw_user_meta_data->>'want'; s uuid;
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', ''), 80), case when w = 'parent' then 'parent' else 'student' end)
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
    elsif w = 'parent' and coalesce(new.raw_user_meta_data->>'link', '') <> '' then
      select student_id into s from public.parent_codes where code = upper(trim(new.raw_user_meta_data->>'link'));
      if s is not null then insert into public.parent_links(parent_id, student_id) values (new.id, s) on conflict do nothing; end if;
    end if;
  exception when others then null;
  end;
  return new;
end; $$;

-- ===== messages =====
create table if not exists public.threads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('direct','class')),
  class_id uuid references public.classes(id) on delete cascade,
  subject text check (char_length(subject) <= 120),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  check (kind = 'direct' or class_id is not null)
);
create unique index if not exists threads_one_per_class on public.threads (class_id) where kind = 'class';
create table if not exists public.thread_members (
  thread_id uuid not null references public.threads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  last_read_at timestamptz not null default 'epoch',
  primary key (thread_id, user_id)
);
create index if not exists tm_user on public.thread_members (user_id);
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  thread_id uuid not null references public.threads(id) on delete cascade,
  sender_id uuid references auth.users(id) on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists messages_thread on public.messages (thread_id, created_at);
create table if not exists public.message_reports (
  id bigint generated always as identity primary key,
  message_id bigint not null references public.messages(id) on delete cascade,
  reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reason text check (char_length(reason) <= 500),
  created_at timestamptz not null default now(),
  resolved boolean not null default false,
  unique (message_id, reporter_id)
);
alter table public.threads enable row level security;
alter table public.thread_members enable row level security;
alter table public.messages enable row level security;
alter table public.message_reports enable row level security;

-- may the current user start a conversation with this person?
create or replace function public.can_message(other uuid) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare r text; o text;
begin
  select role into r from public.profiles where id = auth.uid();
  select role into o from public.profiles where id = other;
  if other = auth.uid() or o is null then return false; end if;
  if r = 'teacher' then
    return (o = 'student' and public.teaches_student(other))
        or (o = 'parent' and exists (select 1 from public.parent_links l where l.parent_id = other and public.teaches_student(l.student_id)));
  elsif r = 'student' then
    return o = 'teacher' and exists (select 1 from public.classes c where c.id = public.my_class()
             and (c.teacher_id = other or exists (select 1 from public.class_teachers ct where ct.class_id = c.id and ct.teacher_id = other)));
  elsif r = 'parent' then
    return o = 'teacher' and public.teaches_child_of_me(other);
  end if;
  return false;
end $$;

create or replace function public.can_see_thread(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.thread_members where thread_id = tid and user_id = auth.uid())
      or exists (select 1 from public.threads t where t.id = tid and t.kind = 'class'
                 and (t.class_id = public.my_class() or public.teaches(t.class_id) or public.parent_of_class(t.class_id)))
      or public.is_owner()
      or exists (select 1 from public.thread_members m join public.schools s on s.admin_id = auth.uid() and s.status = 'approved'
                 join public.profiles a on a.id = auth.uid() and a.role = 'school'
                 join public.profiles t on t.id = m.user_id and t.school_id = s.id and t.role = 'teacher'
                 where m.thread_id = tid);
$$;

create or replace function public.start_thread(other uuid, body text, subject text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  if not public.can_message(other) then raise exception 'You cannot message this person'; end if;
  if char_length(trim(body)) = 0 then raise exception 'Write a message first'; end if;
  select m1.thread_id into t from public.thread_members m1 join public.thread_members m2 on m2.thread_id = m1.thread_id and m2.user_id = other
    join public.threads th on th.id = m1.thread_id and th.kind = 'direct'
    where m1.user_id = auth.uid() and (select count(*) from public.thread_members x where x.thread_id = m1.thread_id) = 2 limit 1;
  if t is null then
    insert into public.threads(kind, subject, created_by) values ('direct', left(nullif(trim(subject), ''), 120), auth.uid()) returning id into t;
    insert into public.thread_members(thread_id, user_id) values (t, auth.uid()), (t, other);
  end if;
  insert into public.messages(thread_id, sender_id, body) values (t, auth.uid(), left(trim(body), 4000));
  return t;
end $$;

create or replace function public.post_announcement(cid uuid, body text) returns uuid
language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  if not public.teaches(cid) then raise exception 'Only the class teacher can post announcements'; end if;
  select id into t from public.threads where kind = 'class' and class_id = cid;
  if t is null then
    insert into public.threads(kind, class_id, subject, created_by) values ('class', cid, 'Class announcements', auth.uid()) returning id into t;
  end if;
  insert into public.messages(thread_id, sender_id, body) values (t, auth.uid(), left(trim(body), 4000));
  return t;
end $$;

create or replace function public.touch_thread() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.threads set last_at = new.created_at where id = new.thread_id;
  update public.thread_members set last_read_at = new.created_at where thread_id = new.thread_id and user_id = new.sender_id;
  return new;
end $$;
drop trigger if exists messages_touch on public.messages;
create trigger messages_touch after insert on public.messages for each row execute function public.touch_thread();

drop policy if exists threads_read on public.threads;
create policy threads_read on public.threads for select to authenticated using (public.can_see_thread(id));
drop policy if exists tm_read on public.thread_members;
create policy tm_read on public.thread_members for select to authenticated using (public.can_see_thread(thread_id));
drop policy if exists tm_update on public.thread_members;
create policy tm_update on public.thread_members for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select to authenticated using (public.can_see_thread(thread_id));
drop policy if exists messages_write on public.messages;
create policy messages_write on public.messages for insert to authenticated with check (
  sender_id = auth.uid() and exists (select 1 from public.threads t where t.id = thread_id and (
    (t.kind = 'direct' and exists (select 1 from public.thread_members m where m.thread_id = t.id and m.user_id = auth.uid()))
    or (t.kind = 'class' and public.teaches(t.class_id)))));
drop policy if exists reports_write on public.message_reports;
create policy reports_write on public.message_reports for insert to authenticated with check (
  reporter_id = auth.uid() and exists (select 1 from public.messages m where m.id = message_id and public.can_see_thread(m.thread_id) and m.sender_id is distinct from auth.uid()));
drop policy if exists reports_read on public.message_reports;
create policy reports_read on public.message_reports for select to authenticated using (
  reporter_id = auth.uid() or public.is_owner()
  or exists (select 1 from public.messages m join public.thread_members tm on tm.thread_id = m.thread_id
             join public.profiles t on t.id = tm.user_id and t.role = 'teacher'
             join public.schools s on s.id = t.school_id and s.admin_id = auth.uid()
             where m.id = message_id));
drop policy if exists reports_update on public.message_reports;
create policy reports_update on public.message_reports for update to authenticated using (public.is_owner()) with check (public.is_owner());

-- inbox: one row per conversation with names, last message and unread count
create or replace function public.my_threads()
returns table(id uuid, kind text, class_name text, title text, last_at timestamptz, last_body text, last_from_me boolean, unread int)
language sql stable security definer set search_path = public as $$
  with mine as (
    select t.*, coalesce(m.last_read_at, 'epoch') as lr from public.threads t
    left join public.thread_members m on m.thread_id = t.id and m.user_id = auth.uid()
    where m.user_id is not null
       or (t.kind = 'class' and (t.class_id = public.my_class() or public.teaches(t.class_id) or public.parent_of_class(t.class_id)))
  )
  select mine.id, mine.kind, c.name,
         case when mine.kind = 'class' then '📣 ' || coalesce(c.name, 'Class') || ' announcements'
              else coalesce((select string_agg(case when p.role = 'parent' then p.full_name || ' (parent)' else p.full_name end, ', ')
                             from public.thread_members x join public.profiles p on p.id = x.user_id
                             where x.thread_id = mine.id and x.user_id <> auth.uid()), 'Conversation') end,
         mine.last_at,
         (select left(body, 140) from public.messages where thread_id = mine.id order by created_at desc limit 1),
         (select sender_id = auth.uid() from public.messages where thread_id = mine.id order by created_at desc limit 1),
         (select count(*)::int from public.messages where thread_id = mine.id and created_at > mine.lr and sender_id is distinct from auth.uid())
  from mine left join public.classes c on c.id = mine.class_id
  order by mine.last_at desc;
$$;

create or replace function public.thread_messages(tid uuid)
returns table(id bigint, sender text, sender_role text, mine boolean, body text, created_at timestamptz, reported boolean)
language sql stable security definer set search_path = public as $$
  select m.id, coalesce(p.full_name, 'Former user'), p.role, m.sender_id = auth.uid(), m.body, m.created_at,
         exists (select 1 from public.message_reports r where r.message_id = m.id and r.reporter_id = auth.uid())
  from public.messages m left join public.profiles p on p.id = m.sender_id
  where m.thread_id = tid and public.can_see_thread(tid)
  order by m.created_at;
$$;

create or replace function public.mark_read(tid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.can_see_thread(tid) then return; end if;
  insert into public.thread_members(thread_id, user_id, last_read_at)
    select tid, auth.uid(), now() where exists (select 1 from public.threads where id = tid and kind = 'class')
    on conflict (thread_id, user_id) do update set last_read_at = now();
  update public.thread_members set last_read_at = now() where thread_id = tid and user_id = auth.uid();
end $$;

-- who the current user may write to
create or replace function public.message_contacts()
returns table(id uuid, name text, role text, context text)
language sql stable security definer set search_path = public as $$
  -- teachers: their students and those students' parents
  select p.id, p.full_name, 'student', c.name from public.profiles p join public.classes c on c.id = p.class_id
   where p.role = 'student' and public.teaches(c.id) and not coalesce(p.hidden, false)
  union all
  select pa.id, pa.full_name, 'parent', 'Parent of ' || split_part(trim(st.full_name), ' ', 1) || ' (' || c.name || ')'
   from public.parent_links l join public.profiles pa on pa.id = l.parent_id join public.profiles st on st.id = l.student_id
   join public.classes c on c.id = st.class_id where public.teaches(c.id)
  union all
  -- students and parents: the teachers of their (child's) class
  select t.id, t.full_name, 'teacher', c.name from public.classes c
   join public.profiles t on t.id = c.teacher_id or t.id in (select teacher_id from public.class_teachers where class_id = c.id)
   where t.role = 'teacher' and (c.id = public.my_class() or public.parent_of_class(c.id))
  order by 3, 2;
$$;

create or replace function public.my_unread() returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(unread), 0)::int from public.my_threads();
$$;

grant select, delete on public.parent_links to authenticated;
grant select on public.parent_codes to authenticated;
grant select on public.threads, public.thread_members, public.messages to authenticated;
grant update (last_read_at) on public.thread_members to authenticated;
grant insert on public.messages to authenticated;
grant select, insert, update on public.message_reports to authenticated;
revoke all on public.parent_links, public.parent_codes, public.threads, public.thread_members, public.messages, public.message_reports from anon;
do $$ declare f text; begin
  foreach f in array array['public.is_parent_of(uuid)','public.parent_of_class(uuid)','public.teaches_child_of_me(uuid)','public.my_parent_code(boolean)',
    'public.link_child(text)','public.child_results(uuid)','public.can_message(uuid)','public.can_see_thread(uuid)','public.start_thread(uuid,text,text)',
    'public.post_announcement(uuid,text)','public.my_threads()','public.thread_messages(uuid)','public.mark_read(uuid)','public.message_contacts()','public.my_unread()'] loop
    execute 'revoke all on function '||f||' from public, anon';
    execute 'grant execute on function '||f||' to authenticated';
  end loop; end $$;
notify pgrst, 'reload schema';
