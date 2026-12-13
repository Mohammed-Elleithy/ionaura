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
