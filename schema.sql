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

-- ===== migration v6 (student / teacher / school accounts, approvals) =====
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
-- Ionaura migration v7: "what we have covered" per class, calendars (personal, class, school), Vale Verde school calendar

-- 1. topics a class has covered: 'b1' = whole chapter, 'b1|cells' = one topic
alter table public.classes add column if not exists covered text[] not null default '{}';

-- 2. a school account only oversees classes when its administrator really is a school account
create or replace function public.oversees_teacher(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.departments d where d.head_id = auth.uid()
    and (tid = auth.uid() or exists (select 1 from public.department_members m where m.department_id = d.id and m.teacher_id = tid)))
  or exists (select 1 from public.schools s join public.profiles t on t.school_id = s.id join public.profiles a on a.id = s.admin_id
    where s.admin_id = auth.uid() and a.role = 'school' and s.status = 'approved' and t.id = tid and t.role = 'teacher');
$$;

-- 3. calendar events
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('personal','class','school')),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  class_id uuid references public.classes(id) on delete cascade,
  school_id uuid references public.schools(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  kind text not null default 'event' check (kind in ('event','lesson','task','meeting','holiday','exam','deadline','trip')),
  starts_on date not null,
  ends_on date,
  start_time time,
  end_time time,
  repeat_weekly boolean not null default false,
  repeat_until date,
  notes text check (char_length(notes) <= 1000),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  check ((scope = 'personal') or (scope = 'class' and class_id is not null) or (scope = 'school' and school_id is not null)),
  check (ends_on is null or ends_on >= starts_on)
);
create index if not exists cal_owner on public.calendar_events (owner_id, starts_on);
create index if not exists cal_class on public.calendar_events (class_id, starts_on);
create index if not exists cal_school on public.calendar_events (school_id, starts_on);
alter table public.calendar_events enable row level security;

create or replace function public.staff_of_school(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.school_id = sid and p.role in ('teacher','school'))
      or exists (select 1 from public.schools s where s.id = sid and s.admin_id = auth.uid());
$$;
create or replace function public.manages_school_calendar(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_owner() or exists (select 1 from public.schools s where s.id = sid and s.admin_id = auth.uid() and s.status = 'approved');
$$;

drop policy if exists cal_read on public.calendar_events;
create policy cal_read on public.calendar_events for select to authenticated using (
  (scope = 'personal' and owner_id = auth.uid())
  or (scope = 'class' and (public.teaches(class_id) or class_id = public.my_class()))
  or (scope = 'school' and public.staff_of_school(school_id)));
drop policy if exists cal_insert on public.calendar_events;
create policy cal_insert on public.calendar_events for insert to authenticated with check (
  owner_id = auth.uid() and (
    scope = 'personal'
    or (scope = 'class' and public.teaches(class_id))
    or (scope = 'school' and public.manages_school_calendar(school_id))));
drop policy if exists cal_update on public.calendar_events;
create policy cal_update on public.calendar_events for update to authenticated
  using ((scope = 'personal' and owner_id = auth.uid()) or (scope = 'class' and public.teaches(class_id)) or (scope = 'school' and public.manages_school_calendar(school_id)))
  with check ((scope = 'personal' and owner_id = auth.uid()) or (scope = 'class' and public.teaches(class_id)) or (scope = 'school' and public.manages_school_calendar(school_id)));
drop policy if exists cal_delete on public.calendar_events;
create policy cal_delete on public.calendar_events for delete to authenticated
  using ((scope = 'personal' and owner_id = auth.uid()) or (scope = 'class' and public.teaches(class_id)) or (scope = 'school' and public.manages_school_calendar(school_id)));

grant select, insert, update, delete on public.calendar_events to authenticated;
revoke all on public.calendar_events from anon;
do $$ declare f text; begin
  foreach f in array array['public.staff_of_school(uuid)','public.manages_school_calendar(uuid)','public.oversees_teacher(uuid)'] loop
    execute 'revoke all on function '||f||' from public, anon';
    execute 'grant execute on function '||f||' to authenticated';
  end loop; end $$;
notify pgrst, 'reload schema';
-- Ionaura migration v8: teacher subject, class materials (one-click upload), file storage

-- 1. the subject a teacher teaches (free text)
alter table public.profiles add column if not exists subject text check (char_length(subject) <= 60);
create or replace function public.set_my_subject(s text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set subject = nullif(left(trim(s), 60), '') where id = auth.uid();
$$;

-- 2. materials a teacher shares with a class
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  kind text not null default 'file' check (kind in ('file','link','note')),
  path text check (char_length(path) <= 400),
  url text check (char_length(url) <= 1000),
  body text check (char_length(body) <= 4000),
  mime text,
  size bigint,
  due_on date,
  created_at timestamptz not null default now()
);
create index if not exists materials_class on public.materials (class_id, created_at desc);
alter table public.materials enable row level security;
drop policy if exists mat_read on public.materials;
create policy mat_read on public.materials for select to authenticated using (public.teaches(class_id) or class_id = public.my_class());
drop policy if exists mat_write on public.materials;
create policy mat_write on public.materials for insert to authenticated with check (teacher_id = auth.uid() and public.teaches(class_id));
drop policy if exists mat_update on public.materials;
create policy mat_update on public.materials for update to authenticated using (public.teaches(class_id)) with check (public.teaches(class_id));
drop policy if exists mat_delete on public.materials;
create policy mat_delete on public.materials for delete to authenticated using (public.teaches(class_id));

create table if not exists public.material_done (
  material_id uuid not null references public.materials(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (material_id, user_id)
);
alter table public.material_done enable row level security;
drop policy if exists md_read on public.material_done;
create policy md_read on public.material_done for select to authenticated using (
  user_id = auth.uid() or exists (select 1 from public.materials m where m.id = material_id and public.teaches(m.class_id)));
drop policy if exists md_ins on public.material_done;
create policy md_ins on public.material_done for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.materials m where m.id = material_id and m.class_id = public.my_class()));
drop policy if exists md_del on public.material_done;
create policy md_del on public.material_done for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.materials to authenticated;
grant select, insert, delete on public.material_done to authenticated;
revoke all on public.materials, public.material_done from anon;
revoke all on function public.set_my_subject(text) from public, anon;
grant execute on function public.set_my_subject(text) to authenticated;

-- 3. private file storage: files live at <class_id>/<random>-<name>
insert into storage.buckets (id, name, public, file_size_limit)
values ('materials', 'materials', false, 26214400)
on conflict (id) do update set public = false, file_size_limit = 26214400;

drop policy if exists mat_files_read on storage.objects;
create policy mat_files_read on storage.objects for select to authenticated using (
  bucket_id = 'materials' and (
    exists (select 1 from public.classes c where c.id::text = (storage.foldername(name))[1] and public.teaches(c.id))
    or (storage.foldername(name))[1] = public.my_class()::text));
drop policy if exists mat_files_ins on storage.objects;
create policy mat_files_ins on storage.objects for insert to authenticated with check (
  bucket_id = 'materials' and exists (select 1 from public.classes c where c.id::text = (storage.foldername(name))[1] and public.teaches(c.id)));
drop policy if exists mat_files_del on storage.objects;
create policy mat_files_del on storage.objects for delete to authenticated using (
  bucket_id = 'materials' and exists (select 1 from public.classes c where c.id::text = (storage.foldername(name))[1] and public.teaches(c.id)));

notify pgrst, 'reload schema';
-- Ionaura migration v9: each class has a subject (students of non-science classes get a simpler home)
alter table public.classes add column if not exists subject text check (char_length(subject) <= 60);
notify pgrst, 'reload schema';
-- Ionaura migration v10: co-teachers. A class can have extra teachers with the same rights as its main teacher
-- (used so one person's school account and personal account share the same classes).
create table if not exists public.class_teachers (
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (class_id, teacher_id)
);
alter table public.class_teachers enable row level security;

create or replace function public.teaches(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes where id = cid and teacher_id = auth.uid())
      or exists (select 1 from public.class_teachers where class_id = cid and teacher_id = auth.uid());
$$;
create or replace function public.teaches_student(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = uid and p.class_id is not null and public.teaches(p.class_id));
$$;
create or replace function public.teaches_assessment(aid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.assessments a where a.id = aid and public.teaches(a.class_id));
$$;

drop policy if exists ct_read on public.class_teachers;
create policy ct_read on public.class_teachers for select to authenticated using (teacher_id = auth.uid() or public.teaches(class_id));

drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes for select to authenticated
  using (public.teaches(id) or id = public.my_class());
drop policy if exists classes_update on public.classes;
create policy classes_update on public.classes for update to authenticated
  using (public.teaches(id)) with check (public.teaches(id));

drop policy if exists mat_write on public.materials;
create policy mat_write on public.materials for insert to authenticated with check (teacher_id = auth.uid() and public.teaches(class_id));

create or replace function public.keep_class_owner() returns trigger language plpgsql as $$
begin
  if new.teacher_id is distinct from old.teacher_id and auth.uid() is not null then raise exception 'The main teacher of a class cannot be changed here'; end if;
  return new;
end; $$;
drop trigger if exists keep_class_owner on public.classes;
create trigger keep_class_owner before update on public.classes for each row execute function public.keep_class_owner();

grant select on public.class_teachers to authenticated;
revoke all on public.class_teachers from anon;
notify pgrst, 'reload schema';
-- Ionaura migration v11: hidden test accounts (not shown to classmates on the leaderboard)
alter table public.profiles add column if not exists hidden boolean not null default false;
create or replace function public.class_board(cid uuid default null, term_start timestamptz default null, term_end timestamptz default null)
returns table(display_name text, aura_total int, aura_week int, hp int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with c as (select coalesce(cid, public.my_class()) as id),
  st as (
    select p.id, p.full_name from c join public.profiles p on p.class_id = c.id and p.role = 'student' and (not p.hidden or p.id = auth.uid())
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
notify pgrst, 'reload schema';
-- Ionaura migration v12: holiday challenge race board + house point rewards
-- Rules (same as the app): answers between the challenge start and end, first try only, not rushed (kind f),
-- each question counts once; a drill question counts up to 10 times. Finishing = 2 house points, first three finishers +1.
-- The reward is added to the term that is running the day after the challenge ends.
create or replace function public.challenge_rows(hid uuid)
returns table(user_id uuid, full_name text, n int, finished_at timestamptz, place int)
language sql stable security definer set search_path = public as $$
  with h as (
    select id, class_id, greatest(1, coalesce(nullif(question_ids[1], '')::int, 100)) as target,
           coalesce(nullif(question_ids[2], '')::timestamptz, created_at) as st, coalesce(due_at, 'infinity'::timestamptz) as en
    from public.homework where id = hid and chapter = '__challenge'
  ),
  s as (select p.id, p.full_name, p.hidden from h join public.profiles p on p.class_id = h.class_id and p.role = 'student'),
  ev as (
    select a.user_id, a.created_at,
           row_number() over (partition by a.user_id, a.chapter, a.question_id order by a.created_at) as k, coalesce(a.kind, 's') as kd
    from public.attempts a join s on s.id = a.user_id, h
    where a.first_try and coalesce(a.kind, 's') <> 'f' and a.created_at >= h.st and a.created_at <= h.en
  ),
  counted as (
    select user_id, created_at, row_number() over (partition by user_id order by created_at) as rn
    from ev where (kd <> 'd' and k = 1) or (kd = 'd' and k <= 10)
  ),
  tot as (select user_id, count(*)::int as n from counted group by user_id),
  fin as (select c.user_id, c.created_at as finished_at from counted c, h where c.rn = h.target)
  select s.id, s.full_name, least(coalesce(tot.n, 0), (select target from h))::int, fin.finished_at,
         case when fin.finished_at is null then null else (rank() over (order by fin.finished_at nulls last))::int end
  from s left join tot on tot.user_id = s.id left join fin on fin.user_id = s.id;
$$;
revoke all on function public.challenge_rows(uuid) from public, anon, authenticated;

create or replace function public.challenge_board(hid uuid)
returns table(display_name text, n int, place int, finished_at timestamptz, is_me boolean)
language sql stable security definer set search_path = public as $$
  select split_part(trim(r.full_name), ' ', 1)
         || case when position(' ' in trim(r.full_name)) > 0
                 and regexp_replace(split_part(trim(r.full_name), ' ', 2), '[^[:alpha:]]', '', 'g') <> ''
                 then ' ' || upper(left(regexp_replace(split_part(trim(r.full_name), ' ', 2), '[^[:alpha:]]', '', 'g'), 1)) || '.' else '' end,
         r.n, r.place, r.finished_at, r.user_id = auth.uid()
  from public.homework h cross join lateral public.challenge_rows(h.id) r
  join public.profiles p on p.id = r.user_id
  where h.id = hid and (h.class_id = public.my_class() or public.teaches(h.class_id))
    and (not p.hidden or p.id = auth.uid())
  order by r.place nulls last, r.n desc, 1;
$$;
revoke all on function public.challenge_board(uuid) from public, anon;
grant execute on function public.challenge_board(uuid) to authenticated;

create or replace function public.class_board(cid uuid default null, term_start timestamptz default null, term_end timestamptz default null)
returns table(display_name text, aura_total int, aura_week int, hp int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with c as (select coalesce(cid, public.my_class()) as id),
  st as (
    select p.id, p.full_name from c join public.profiles p on p.class_id = c.id and p.role = 'student' and (not p.hidden or p.id = auth.uid())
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
  ),
  bonus as (
    select r.user_id, sum(2 + case when r.place <= 3 then 1 else 0 end)::int as b
    from public.homework h cross join lateral public.challenge_rows(h.id) r
    where h.class_id = (select id from c) and h.chapter = '__challenge' and r.finished_at is not null
      and term_start is not null and h.due_at + interval '1 day' >= term_start and h.due_at + interval '1 day' < coalesce(term_end, 'infinity')
    group by r.user_id
  )
  select split_part(trim(st.full_name), ' ', 1)
         || case when position(' ' in trim(st.full_name)) > 0
                 and regexp_replace(split_part(trim(st.full_name), ' ', 2), '[^[:alpha:]]', '', 'g') <> ''
                 then ' ' || upper(left(regexp_replace(split_part(trim(st.full_name), ' ', 2), '[^[:alpha:]]', '', 'g'), 1)) || '.' else '' end,
         coalesce(aura.tot, 0), coalesce(aura.wk, 0),
         (least((coalesce(sl.s, 0) + coalesce(dr.d, 0)) / 20, coalesce(sl.l, 0) / 10) + coalesce(bonus.b, 0))::int,
         st.id = auth.uid()
  from st left join aura on aura.user_id = st.id left join sl on sl.user_id = st.id left join dr on dr.user_id = st.id left join bonus on bonus.user_id = st.id
  order by 2 desc, 1
  limit 200;
$$;

notify pgrst, 'reload schema';
-- Ionaura migration v13: fair challenges. A challenge can carry a fixed pool of questions (the class's covered topics);
-- then only fully correct first tries at pool questions count, each once.
alter table public.homework drop constraint if exists homework_question_ids_check;
alter table public.homework add constraint homework_question_ids_check check (
  cardinality(question_ids) between 1 and 80 or (chapter = '__challenge' and cardinality(question_ids) <= 2000));
create or replace function public.challenge_rows(hid uuid)
returns table(user_id uuid, full_name text, n int, finished_at timestamptz, place int)
language sql stable security definer set search_path = public as $$
  with h as (
    select id, class_id, greatest(1, coalesce(nullif(question_ids[1], '')::int, 100)) as target,
           coalesce(nullif(question_ids[2], '')::timestamptz, created_at) as st, coalesce(due_at, 'infinity'::timestamptz) as en,
           case when question_ids[3] = 'pool' then question_ids[4:] else null end as pool
    from public.homework where id = hid and chapter = '__challenge'
  ),
  s as (select p.id, p.full_name, p.hidden from h join public.profiles p on p.class_id = h.class_id and p.role = 'student'),
  ev as (
    select a.user_id, a.created_at,
           row_number() over (partition by a.user_id, a.chapter, a.question_id order by a.created_at) as k, coalesce(a.kind, 's') as kd
    from public.attempts a join s on s.id = a.user_id, h
    where a.first_try and coalesce(a.kind, 's') <> 'f' and a.created_at >= h.st and a.created_at <= h.en
      and (h.pool is null or (a.got >= a.out_of and a.chapter || '/' || a.question_id = any(h.pool)))
  ),
  counted as (
    select user_id, created_at, row_number() over (partition by user_id order by created_at) as rn
    from ev, h where k = 1 or (h.pool is null and kd = 'd' and k <= 10)
  ),
  tot as (select user_id, count(*)::int as n from counted group by user_id),
  fin as (select c.user_id, c.created_at as finished_at from counted c, h where c.rn = h.target)
  select s.id, s.full_name, least(coalesce(tot.n, 0), (select target from h))::int, fin.finished_at,
         case when fin.finished_at is null then null else (rank() over (order by fin.finished_at nulls last))::int end
  from s left join tot on tot.user_id = s.id left join fin on fin.user_id = s.id;
$$;
revoke all on function public.challenge_rows(uuid) from public, anon, authenticated;
notify pgrst, 'reload schema';
-- Ionaura migration v14: pool challenges count each question's FIRST answer during the challenge (must be fully right, not rushed).
create or replace function public.challenge_rows(hid uuid)
returns table(user_id uuid, full_name text, n int, finished_at timestamptz, place int)
language sql stable security definer set search_path = public as $$
  with h as (
    select id, class_id, greatest(1, coalesce(nullif(question_ids[1], '')::int, 100)) as target,
           coalesce(nullif(question_ids[2], '')::timestamptz, created_at) as st, coalesce(due_at, 'infinity'::timestamptz) as en,
           case when question_ids[3] = 'pool' then question_ids[4:] else null end as pool
    from public.homework where id = hid and chapter = '__challenge'
  ),
  s as (select p.id, p.full_name, p.hidden from h join public.profiles p on p.class_id = h.class_id and p.role = 'student'),
  ev as (
    select a.user_id, a.created_at, a.got, a.out_of, a.first_try, coalesce(a.kind, 's') as kd,
           row_number() over (partition by a.user_id, a.chapter, a.question_id order by a.created_at, a.id) as k
    from public.attempts a join s on s.id = a.user_id, h
    where a.created_at >= h.st and a.created_at <= h.en
      and (h.pool is null or a.chapter || '/' || a.question_id = any(h.pool))
      and (h.pool is not null or (a.first_try and coalesce(a.kind, 's') <> 'f'))
  ),
  counted as (
    select user_id, created_at, row_number() over (partition by user_id order by created_at) as rn
    from ev, h
    where (h.pool is not null and k = 1 and kd <> 'f' and got >= out_of)
       or (h.pool is null and ((kd <> 'd' and k = 1) or (kd = 'd' and k <= 10)))
  ),
  tot as (select user_id, count(*)::int as n from counted group by user_id),
  fin as (select c.user_id, c.created_at as finished_at from counted c, h where c.rn = h.target)
  select s.id, s.full_name, least(coalesce(tot.n, 0), (select target from h))::int, fin.finished_at,
         case when fin.finished_at is null then null else (rank() over (order by fin.finished_at nulls last))::int end
  from s left join tot on tot.user_id = s.id left join fin on fin.user_id = s.id;
$$;
revoke all on function public.challenge_rows(uuid) from public, anon, authenticated;
notify pgrst, 'reload schema';
-- Ionaura migration v15: score integrity. The server, not the browser, now decides:
--  * the question must exist (for Ionaura's own chapters), marks are capped at the question's real marks
--  * whether this is the student's first try
--  * the question kind (short / long / drill), which drives house points
--  * "rushed": an answer that arrives sooner after the student's previous answer than a person could read and answer
create table if not exists public.question_bank (
  chapter text not null,
  qid text not null,
  marks smallint,
  kind text not null check (kind in ('s','l','d')),
  min_ms int not null default 3000,
  primary key (chapter, qid)
);
alter table public.question_bank enable row level security;
drop policy if exists qb_read on public.question_bank;
create policy qb_read on public.question_bank for select to authenticated using (true);
grant select on public.question_bank to authenticated;
revoke all on public.question_bank from anon;

create or replace function public.attempt_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; b record; prev timestamptz;
begin
  new.created_at := now();
  select count(*) into n from public.attempts where user_id = new.user_id and created_at > now() - interval '1 minute';
  if n >= 30 then raise exception 'Too many answers in one minute. Slow down and take your time.'; end if;
  select count(*) into n from public.attempts where user_id = new.user_id and created_at > now() - interval '1 day';
  if n >= 600 then raise exception 'Daily limit reached. Come back tomorrow!'; end if;

  select * into b from public.question_bank where chapter = new.chapter and qid = new.question_id;
  if b is null then
    if exists (select 1 from public.question_bank where chapter = new.chapter) then
      raise exception 'Unknown question';
    end if;
    return new;  -- teacher-made or future content: stored, but not checked here
  end if;

  if b.marks is not null then new.out_of := least(new.out_of, b.marks); end if;
  new.got := least(greatest(new.got, 0), new.out_of);
  new.first_try := b.kind = 'd' or not exists (
    select 1 from public.attempts where user_id = new.user_id and chapter = new.chapter and question_id = new.question_id);
  select max(created_at) into prev from public.attempts where user_id = new.user_id;
  if new.kind = 'f' or (prev is not null and now() - prev < make_interval(secs => b.min_ms / 1000.0)) then
    new.kind := 'f';
  else
    new.kind := b.kind;
  end if;
  return new;
end $$;

-- teacher view: answers that look scripted (many fully right answers at near-minimum speed)
create or replace function public.integrity_flags(cid uuid)
returns table(student text, answers int, rushed int, fast_full int, last_at timestamptz)
language sql stable security definer set search_path = public as $$
  with a as (
    select x.user_id, x.kind, x.got, x.out_of, x.created_at,
           x.created_at - lag(x.created_at) over (partition by x.user_id order by x.created_at) as gap
    from public.attempts x join public.profiles p on p.id = x.user_id
    where p.class_id = cid and public.teaches(cid) and x.created_at > now() - interval '30 days'
  )
  select p.full_name, count(*)::int,
         count(*) filter (where a.kind = 'f')::int,
         count(*) filter (where a.kind <> 'f' and a.got = a.out_of and a.gap < interval '6 seconds')::int,
         max(a.created_at)
  from a join public.profiles p on p.id = a.user_id
  group by p.full_name
  order by 3 desc, 4 desc;
$$;
revoke all on function public.integrity_flags(uuid) from public, anon;
grant execute on function public.integrity_flags(uuid) to authenticated;
notify pgrst, 'reload schema';
-- Ionaura migration v16: nightly in-database backups (no passwords needed).
-- Every night at 02:17 (UTC) a full copy of every Ionaura table, plus the account list, is saved
-- into the private "backup" schema. The last 14 nights are kept. The website and API cannot see this schema.
create extension if not exists pg_cron;
create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;

create table if not exists backup.snapshots (
  id bigint generated always as identity primary key,
  taken_at timestamptz not null default now(),
  tbl text not null,
  row_count int not null,
  data jsonb not null
);
create index if not exists snapshots_taken on backup.snapshots (taken_at, tbl);
revoke all on backup.snapshots from public, anon, authenticated;

create or replace function backup.take() returns text
language plpgsql security definer set search_path = public, backup as $$
declare t record; n int; d jsonb; total int := 0; ts timestamptz := now();
begin
  for t in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
           where s.nspname = 'public' and c.relkind = 'r' order by 1 loop
    execute format('select count(*)::int, coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x', t.relname) into n, d;
    insert into backup.snapshots(taken_at, tbl, row_count, data) values (ts, t.relname, n, d);
    total := total + 1;
  end loop;
  select count(*)::int, coalesce(jsonb_agg(jsonb_build_object('id', id, 'email', email, 'created_at', created_at,
           'email_confirmed_at', email_confirmed_at, 'raw_user_meta_data', raw_user_meta_data)), '[]'::jsonb)
    into n, d from auth.users;
  insert into backup.snapshots(taken_at, tbl, row_count, data) values (ts, 'auth.users', n, d);
  delete from backup.snapshots where taken_at < now() - interval '14 days';
  return total + 1 || ' tables saved at ' || ts;
end $$;
revoke all on function backup.take() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'ionaura-nightly-backup';
select cron.schedule('ionaura-nightly-backup', '17 2 * * *', 'select backup.take()');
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
-- Ionaura migration v18: the main teacher of a class can add or remove co-teachers by email.
create or replace function public.add_coteacher(cid uuid, email text) returns text
language plpgsql security definer set search_path = public as $$
declare t uuid; nm text;
begin
  if not exists (select 1 from public.classes where id = cid and teacher_id = auth.uid()) then raise exception 'Only the teacher who owns this class can add co-teachers'; end if;
  select u.id, p.full_name into t, nm from auth.users u join public.profiles p on p.id = u.id
   where lower(u.email) = lower(trim(add_coteacher.email)) and p.role = 'teacher';
  if t is null then raise exception 'No approved teacher account uses that email yet. Ask them to sign up first.'; end if;
  if t = auth.uid() then raise exception 'You already teach this class'; end if;
  insert into public.class_teachers(class_id, teacher_id) values (cid, t) on conflict do nothing;
  return nm;
end $$;
create or replace function public.remove_coteacher(cid uuid, tid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.classes where id = cid and teacher_id = auth.uid()) and tid <> auth.uid() then raise exception 'Only the teacher who owns this class can remove co-teachers'; end if;
  delete from public.class_teachers where class_id = cid and teacher_id = tid;
end $$;
create or replace function public.class_coteachers(cid uuid) returns table(id uuid, full_name text)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name from public.class_teachers ct join public.profiles p on p.id = ct.teacher_id
  where ct.class_id = cid and public.teaches(cid);
$$;
revoke all on function public.add_coteacher(uuid,text), public.remove_coteacher(uuid,uuid), public.class_coteachers(uuid) from public, anon;
grant execute on function public.add_coteacher(uuid,text), public.remove_coteacher(uuid,uuid), public.class_coteachers(uuid) to authenticated;
notify pgrst, 'reload schema';
-- Ionaura migration v19: archive classes, move students between classes, and a log of staff actions.

-- ===== archive =====
alter table public.classes add column if not exists archived boolean not null default false;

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
  if c.archived then raise exception 'This class has been archived by its teacher. Ask your teacher for the code of your current class.'; end if;
  if me.class_id = c.id then return c.name; end if;
  select s2.* into s from public.schools s2 join public.profiles t on t.school_id = s2.id where t.id = c.teacher_id and s2.status = 'approved';
  if s.id is not null and s.students_school_email_only and not (d = any(s.domains)) then
    raise exception 'This school only allows student accounts with a school email (%). Please sign up with your school email.', array_to_string(s.domains, ', ');
  end if;
  perform set_config('triad.joining', 'yes', true);
  update public.profiles set pending_class_id = c.id, requested_at = now() where id = auth.uid();
  return c.name;
end; $$;

-- ===== move a student to another class the same teacher teaches =====
create or replace function public.move_student(student uuid, to_class uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.teaches_student(student), false) or not coalesce(public.teaches(to_class), false) then raise exception 'You can only move students between your own classes'; end if;
  if (select archived from public.classes where id = to_class) then raise exception 'That class is archived'; end if;
  perform set_config('triad.joining', 'yes', true);
  update public.profiles set class_id = to_class, pending_class_id = null where id = student and role = 'student';
end; $$;
revoke all on function public.move_student(uuid,uuid) from public, anon;
grant execute on function public.move_student(uuid,uuid) to authenticated;

-- ===== log of staff actions =====
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  actor_name text,
  school_id uuid,
  action text not null,
  target text,
  details jsonb
);
create index if not exists audit_school on public.audit_log (school_id, at desc);
create index if not exists audit_actor on public.audit_log (actor, at desc);
alter table public.audit_log enable row level security;
drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated using (
  actor = auth.uid() or public.is_owner()
  or exists (select 1 from public.schools s join public.profiles a on a.id = auth.uid() and a.role = 'school'
             where s.id = audit_log.school_id and s.admin_id = auth.uid() and s.status = 'approved'));
grant select on public.audit_log to authenticated;
revoke all on public.audit_log from anon;

create or replace function public.audit(action text, target text, details jsonb default null) returns void
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  insert into public.audit_log(actor, actor_name, school_id, action, target, details)
  values (auth.uid(), coalesce(p.full_name, 'System'), p.school_id, action, left(target, 200), details);
end $$;
revoke all on function public.audit(text,text,jsonb) from public, anon, authenticated;

create or replace function public.audit_trg() returns trigger
language plpgsql security definer set search_path = public as $$
declare cname text;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  if tg_table_name = 'classes' then
    if tg_op = 'INSERT' then perform public.audit('class created', new.name, null);
    elsif tg_op = 'DELETE' then perform public.audit('class deleted', old.name, null);
    elsif new.archived is distinct from old.archived then perform public.audit(case when new.archived then 'class archived' else 'class restored' end, new.name, null);
    end if;
  elsif tg_table_name = 'class_teachers' then
    select name into cname from public.classes where id = coalesce(new.class_id, old.class_id);
    perform public.audit(case when tg_op = 'INSERT' then 'co-teacher added' else 'co-teacher removed' end, cname,
      jsonb_build_object('teacher', (select full_name from public.profiles where id = coalesce(new.teacher_id, old.teacher_id))));
  elsif tg_table_name = 'profiles' then
    if new.class_id is distinct from old.class_id and new.role = 'student' and auth.uid() <> new.id then
      perform public.audit(case when new.class_id is null then 'student removed from class' when old.class_id is null then 'student approved into class' else 'student moved between classes' end,
        new.full_name, jsonb_build_object('from', (select name from public.classes where id = old.class_id), 'to', (select name from public.classes where id = new.class_id)));
    end if;
  elsif tg_table_name = 'homework' and tg_op = 'DELETE' then perform public.audit('homework deleted', old.title, null);
  elsif tg_table_name = 'materials' and tg_op = 'DELETE' then perform public.audit('material deleted', old.title, null);
  elsif tg_table_name = 'assessments' then
    if tg_op = 'DELETE' then perform public.audit('assessment deleted', old.title, null);
    elsif tg_op = 'INSERT' then perform public.audit('assessment created', new.title, null); end if;
  elsif tg_table_name = 'assessment_results' and tg_op = 'UPDATE' and new.marks is distinct from old.marks then
    perform public.audit('marks changed', (select a.title from public.assessments a where a.id = new.assessment_id),
      jsonb_build_object('student', (select full_name from public.profiles where id = new.student_id)));
  elsif tg_table_name = 'teacher_requests' and new.status is distinct from old.status then
    perform public.audit('teacher ' || new.status, new.full_name, jsonb_build_object('email', new.email));
  elsif tg_table_name = 'message_reports' then
    if tg_op = 'INSERT' then perform public.audit('message reported', null, jsonb_build_object('message', new.message_id));
    elsif new.resolved and not old.resolved then perform public.audit('report resolved', null, jsonb_build_object('message', new.message_id)); end if;
  end if;
  return coalesce(new, old);
end $$;

do $$ declare t text; begin
  foreach t in array array['classes','class_teachers','profiles','homework','materials','assessments','assessment_results','teacher_requests','message_reports'] loop
    execute format('drop trigger if exists zz_audit on public.%I', t);
    execute format('create trigger zz_audit after insert or update or delete on public.%I for each row execute function public.audit_trg()', t);
  end loop; end $$;

notify pgrst, 'reload schema';
