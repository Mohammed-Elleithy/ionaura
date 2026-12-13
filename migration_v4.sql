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
