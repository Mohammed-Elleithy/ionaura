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
-- Ionaura migration v2: question kind on attempts + full class leaderboard (aura, level data, house points)
alter table public.attempts add column if not exists kind text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'attempts_kind_check') then
    alter table public.attempts add constraint attempts_kind_check check (kind is null or kind in ('s','l','d'));
  end if;
end $$;

create or replace function public.class_board(cid uuid default null, term_start timestamptz default null, term_end timestamptz default null)
returns table(display_name text, aura_total int, aura_week int, hp int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with c as (select coalesce(cid, public.my_class()) as id),
  st as (
    select p.id, p.full_name from c join public.profiles p on p.class_id = c.id and p.role = 'student'
    where c.id is not null and (c.id = public.my_class() or public.teaches(c.id))
  ),
  a as (
    select x.user_id, x.chapter, x.question_id, x.got, x.out_of, x.created_at,
           coalesce(x.kind, case when (jsonb_typeof(x.answer) = 'object' and x.answer ? 'ticks') or left(coalesce(x.answer::text,''), 12) = '"data:image/' then case when x.out_of >= 2 then 'l' else 's' end else 's' end) as k
    from public.attempts x join st on st.id = x.user_id
    where x.first_try
  ),
  firsts as (
    select distinct on (user_id, chapter, question_id) * from a where k <> 'd'
    order by user_id, chapter, question_id, created_at
  ),
  scored as (select * from firsts union all select * from a where k = 'd'),
  aura as (
    select user_id,
           sum(got * 5 + case when got = out_of then 5 else 0 end)::int as tot,
           sum(case when created_at >= date_trunc('week', now()) then got * 5 + case when got = out_of then 5 else 0 end else 0 end)::int as wk
    from scored group by user_id
  ),
  term as (
    select * from a
    where term_start is not null and created_at >= term_start and created_at < coalesce(term_end, 'infinity') and created_at <= now()
      and got * 2 >= out_of
  ),
  sl as (
    select user_id,
           count(distinct chapter || '/' || question_id) filter (where k = 's') as s,
           count(distinct chapter || '/' || question_id) filter (where k = 'l') as l
    from term group by user_id
  ),
  dr as (
    select user_id, sum(least(n, 10)) as d from (
      select user_id, chapter, question_id, date_trunc('week', created_at) w, count(*) n from term where k = 'd' group by 1, 2, 3, 4
    ) z group by user_id
  )
  select split_part(trim(st.full_name), ' ', 1)
         || case when position(' ' in trim(st.full_name)) > 0
                 and regexp_replace(split_part(trim(st.full_name), ' ', 2), '[^[:alpha:]]', '', 'g') <> ''
                 then ' ' || upper(left(regexp_replace(split_part(trim(st.full_name), ' ', 2), '[^[:alpha:]]', '', 'g'), 1)) || '.' else '' end,
         coalesce(aura.tot, 0), coalesce(aura.wk, 0),
         least((coalesce(sl.s, 0) + coalesce(dr.d, 0)) / 20, coalesce(sl.l, 0) / 10)::int,
         st.id = auth.uid()
  from st left join aura on aura.user_id = st.id left join sl on sl.user_id = st.id left join dr on dr.user_id = st.id
  order by 2 desc, 1
  limit 200;
$$;
revoke all on function public.class_board(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function public.class_board(uuid, timestamptz, timestamptz) to authenticated;
-- Ionaura migration v3: fair-play guards
alter table public.attempts drop constraint if exists attempts_kind_check;
alter table public.attempts add constraint attempts_kind_check check (kind is null or kind in ('s','l','d','f'));

-- the server sets the time of every answer (no back-dating) and blocks floods of fake answers
create or replace function public.attempt_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  new.created_at := now();
  select count(*) into n from public.attempts where user_id = new.user_id and created_at > now() - interval '1 minute';
  if n >= 30 then raise exception 'Too many answers in one minute. Slow down and take your time.'; end if;
  select count(*) into n from public.attempts where user_id = new.user_id and created_at > now() - interval '1 day';
  if n >= 600 then raise exception 'Daily limit reached. Come back tomorrow!'; end if;
  return new;
end $$;
drop trigger if exists attempts_guard on public.attempts;
create trigger attempts_guard before insert on public.attempts for each row execute function public.attempt_guard();
create index if not exists attempts_user_time on public.attempts (user_id, created_at);

-- leaderboard ignores too-fast answers
create or replace function public.class_board(cid uuid default null, term_start timestamptz default null, term_end timestamptz default null)
returns table(display_name text, aura_total int, aura_week int, hp int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with c as (select coalesce(cid, public.my_class()) as id),
  st as (
    select p.id, p.full_name from c join public.profiles p on p.class_id = c.id and p.role = 'student'
    where c.id is not null and (c.id = public.my_class() or public.teaches(c.id))
  ),
  a as (
    select x.user_id, x.chapter, x.question_id, x.got, x.out_of, x.created_at,
           coalesce(x.kind, case when (jsonb_typeof(x.answer) = 'object' and x.answer ? 'ticks') or left(coalesce(x.answer::text,''), 12) = '"data:image/' then case when x.out_of >= 2 then 'l' else 's' end else 's' end) as k
    from public.attempts x join st on st.id = x.user_id
    where x.first_try and coalesce(x.kind, '') <> 'f'
  ),
  firsts as (
    select distinct on (user_id, chapter, question_id) * from a where k <> 'd'
    order by user_id, chapter, question_id, created_at
  ),
  scored as (select * from firsts union all select * from a where k = 'd'),
  aura as (
    select user_id,
           sum(got * 5 + case when got = out_of then 5 else 0 end)::int as tot,
           sum(case when created_at >= date_trunc('week', now()) then got * 5 + case when got = out_of then 5 else 0 end else 0 end)::int as wk
    from scored group by user_id
  ),
  term as (
    select * from a
    where term_start is not null and created_at >= term_start and created_at < coalesce(term_end, 'infinity') and created_at <= now()
      and got * 2 >= out_of
  ),
  sl as (
    select user_id,
           count(distinct chapter || '/' || question_id) filter (where k = 's') as s,
           count(distinct chapter || '/' || question_id) filter (where k = 'l') as l
    from term group by user_id
  ),
  dr as (
    select user_id, sum(least(n, 10)) as d from (
      select user_id, chapter, question_id, date_trunc('week', created_at) w, count(*) n from term where k = 'd' group by 1, 2, 3, 4
    ) z group by user_id
  )
  select split_part(trim(st.full_name), ' ', 1)
         || case when position(' ' in trim(st.full_name)) > 0
                 and regexp_replace(split_part(trim(st.full_name), ' ', 2), '[^[:alpha:]]', '', 'g') <> ''
                 then ' ' || upper(left(regexp_replace(split_part(trim(st.full_name), ' ', 2), '[^[:alpha:]]', '', 'g'), 1)) || '.' else '' end,
         coalesce(aura.tot, 0), coalesce(aura.wk, 0),
         least((coalesce(sl.s, 0) + coalesce(dr.d, 0)) / 20, coalesce(sl.l, 0) / 10)::int,
         st.id = auth.uid()
  from st left join aura on aura.user_id = st.id left join sl on sl.user_id = st.id left join dr on dr.user_id = st.id
  order by 2 desc, 1
  limit 200;
$$;
revoke all on function public.class_board(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function public.class_board(uuid, timestamptz, timestamptz) to authenticated;

-- ===== migration v4 (notes, reports, assessments) =====
-- Ionaura migration v4: notes, comments and reports about each student; paper assessments and their marks
-- Students can never read notes. They only see their own marks for assessments the teacher has released.

create table if not exists public.student_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null default 'note' check (kind in ('note','classwork','behaviour','assessment','parent','report')),
  term text check (char_length(term) <= 40),
  body text not null check (char_length(body) between 1 and 8000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists student_notes_student on public.student_notes (student_id, created_at desc);
alter table public.student_notes enable row level security;
drop policy if exists notes_read on public.student_notes;
create policy notes_read on public.student_notes for select to authenticated
  using (author_id = auth.uid() or (public.is_teacher() and public.teaches_student(student_id)));
drop policy if exists notes_insert on public.student_notes;
create policy notes_insert on public.student_notes for insert to authenticated
  with check (author_id = auth.uid() and public.is_teacher() and public.teaches_student(student_id));
drop policy if exists notes_update on public.student_notes;
create policy notes_update on public.student_notes for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
drop policy if exists notes_delete on public.student_notes;
create policy notes_delete on public.student_notes for delete to authenticated
  using (author_id = auth.uid());

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  kind text not null default 'test' check (kind in ('mock','test','quiz','practical','other')),
  held_on date,
  questions jsonb not null default '[]'::jsonb,
  boundaries jsonb,
  released boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists assessments_class on public.assessments (class_id, held_on desc);
alter table public.assessments enable row level security;
drop policy if exists assess_read on public.assessments;
create policy assess_read on public.assessments for select to authenticated using (public.teaches(class_id));
drop policy if exists assess_insert on public.assessments;
create policy assess_insert on public.assessments for insert to authenticated
  with check (public.teaches(class_id) and created_by = auth.uid());
drop policy if exists assess_update on public.assessments;
create policy assess_update on public.assessments for update to authenticated
  using (public.teaches(class_id)) with check (public.teaches(class_id));
drop policy if exists assess_delete on public.assessments;
create policy assess_delete on public.assessments for delete to authenticated using (public.teaches(class_id));

create table if not exists public.assessment_results (
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  marks jsonb not null default '[]'::jsonb,
  total numeric,
  absent boolean not null default false,
  comment text check (char_length(comment) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (assessment_id, student_id)
);
create index if not exists assessment_results_student on public.assessment_results (student_id);
alter table public.assessment_results enable row level security;
create or replace function public.teaches_assessment(aid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.assessments a join public.classes c on c.id = a.class_id
                 where a.id = aid and c.teacher_id = auth.uid());
$$;
drop policy if exists ares_read on public.assessment_results;
create policy ares_read on public.assessment_results for select to authenticated
  using (public.teaches_assessment(assessment_id));
drop policy if exists ares_insert on public.assessment_results;
create policy ares_insert on public.assessment_results for insert to authenticated
  with check (public.teaches_assessment(assessment_id) and public.teaches_student(student_id));
drop policy if exists ares_update on public.assessment_results;
create policy ares_update on public.assessment_results for update to authenticated
  using (public.teaches_assessment(assessment_id)) with check (public.teaches_assessment(assessment_id) and public.teaches_student(student_id));
drop policy if exists ares_delete on public.assessment_results;
create policy ares_delete on public.assessment_results for delete to authenticated
  using (public.teaches_assessment(assessment_id));

-- a student's own marks for released assessments (no teacher comments)
create or replace function public.my_results()
returns table (title text, kind text, held_on date, questions jsonb, boundaries jsonb, marks jsonb, total numeric, absent boolean)
language sql stable security definer set search_path = public as $$
  select a.title, a.kind, a.held_on, a.questions, a.boundaries, r.marks, r.total, r.absent
  from public.assessment_results r join public.assessments a on a.id = r.assessment_id
  where r.student_id = auth.uid() and a.released
  order by a.held_on desc nulls last;
$$;
revoke all on function public.my_results() from public, anon;
grant execute on function public.my_results() to authenticated;
revoke all on function public.teaches_assessment(uuid) from public, anon;
grant execute on function public.teaches_assessment(uuid) to authenticated;

-- table access for logged-in users (row rules above still decide which rows)
grant select, insert, update, delete on public.student_notes, public.assessments, public.assessment_results to authenticated;
revoke all on public.student_notes, public.assessments, public.assessment_results from anon;
notify pgrst, 'reload schema';

-- ===== migration v5 (predictions, departments, rosters) =====
-- Ionaura migration v5: predicted grades, departments (head-of-department read-only view), class rosters

-- 1. predicted grades are saved as notes of kind 'prediction'
alter table public.student_notes drop constraint if exists student_notes_kind_check;
alter table public.student_notes add constraint student_notes_kind_check
  check (kind in ('note','classwork','behaviour','assessment','parent','report','prediction'));

-- 2. class roster: the names a teacher expects, to see who has not joined yet
alter table public.classes add column if not exists roster text[] not null default '{}';

-- 3. departments
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  head_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  join_code text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists public.department_members (
  department_id uuid not null references public.departments(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (department_id, teacher_id)
);
alter table public.departments enable row level security;
alter table public.department_members enable row level security;

create or replace function public.oversees_teacher(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.departments d where d.head_id = auth.uid()
    and (tid = auth.uid() or exists (select 1 from public.department_members m where m.department_id = d.id and m.teacher_id = tid)));
$$;
create or replace function public.oversees_class(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes c where c.id = cid and public.oversees_teacher(c.teacher_id));
$$;
create or replace function public.oversees_student(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p join public.classes c on c.id = p.class_id
    where p.id = uid and public.oversees_teacher(c.teacher_id));
$$;
create or replace function public.in_department(did uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.department_members where department_id = did and teacher_id = auth.uid());
$$;

drop policy if exists dept_read on public.departments;
create policy dept_read on public.departments for select to authenticated
  using (head_id = auth.uid() or public.in_department(id));
drop policy if exists dept_insert on public.departments;
create policy dept_insert on public.departments for insert to authenticated
  with check (head_id = auth.uid() and public.is_teacher());
drop policy if exists dept_update on public.departments;
create policy dept_update on public.departments for update to authenticated
  using (head_id = auth.uid()) with check (head_id = auth.uid());
drop policy if exists dept_delete on public.departments;
create policy dept_delete on public.departments for delete to authenticated using (head_id = auth.uid());

drop policy if exists dmem_read on public.department_members;
create policy dmem_read on public.department_members for select to authenticated
  using (teacher_id = auth.uid() or exists (select 1 from public.departments d where d.id = department_id and d.head_id = auth.uid()));
drop policy if exists dmem_delete on public.department_members;
create policy dmem_delete on public.department_members for delete to authenticated
  using (teacher_id = auth.uid() or exists (select 1 from public.departments d where d.id = department_id and d.head_id = auth.uid()));

create or replace function public.join_department(code text) returns text
language plpgsql security definer set search_path = public as $$
declare d public.departments;
begin
  if not public.is_teacher() then raise exception 'Only teachers can join a department'; end if;
  select * into d from public.departments where upper(join_code) = upper(trim(code));
  if d.id is null then raise exception 'That department code was not found'; end if;
  insert into public.department_members(department_id, teacher_id) values (d.id, auth.uid()) on conflict do nothing;
  return d.name;
end $$;

-- 4. heads of department can READ (never change) their department's classes, students and results
drop policy if exists classes_hod_read on public.classes;
create policy classes_hod_read on public.classes for select to authenticated using (public.oversees_teacher(teacher_id));
drop policy if exists profiles_hod_read on public.profiles;
create policy profiles_hod_read on public.profiles for select to authenticated
  using (public.oversees_teacher(id) or public.oversees_student(id) or exists (
    select 1 from public.department_members m join public.departments d on d.id = m.department_id
    where m.teacher_id = auth.uid() and d.head_id = profiles.id));
drop policy if exists attempts_hod_read on public.attempts;
create policy attempts_hod_read on public.attempts for select to authenticated using (public.oversees_student(user_id));
drop policy if exists homework_hod_read on public.homework;
create policy homework_hod_read on public.homework for select to authenticated using (public.oversees_class(class_id));
drop policy if exists submissions_hod_read on public.submissions;
create policy submissions_hod_read on public.submissions for select to authenticated using (public.oversees_student(user_id));
drop policy if exists assess_hod_read on public.assessments;
create policy assess_hod_read on public.assessments for select to authenticated using (public.oversees_class(class_id));
drop policy if exists ares_hod_read on public.assessment_results;
create policy ares_hod_read on public.assessment_results for select to authenticated
  using (exists (select 1 from public.assessments a where a.id = assessment_id and public.oversees_class(a.class_id)));
drop policy if exists notes_hod_read on public.student_notes;
create policy notes_hod_read on public.student_notes for select to authenticated
  using (kind in ('report','prediction') and public.oversees_student(student_id));

-- 5. access for logged-in users only (row rules above decide which rows)
grant select, insert, update, delete on public.departments to authenticated;
grant select, delete on public.department_members to authenticated;
revoke all on public.departments, public.department_members from anon;
revoke all on function public.join_department(text) from public, anon;
grant execute on function public.join_department(text) to authenticated;
revoke all on function public.oversees_teacher(uuid), public.oversees_class(uuid), public.oversees_student(uuid), public.in_department(uuid) from public, anon;
grant execute on function public.oversees_teacher(uuid), public.oversees_class(uuid), public.oversees_student(uuid), public.in_department(uuid) to authenticated;
notify pgrst, 'reload schema';
