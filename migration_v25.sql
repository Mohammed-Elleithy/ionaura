-- Ionaura migration v25: second marking (moderation) of assessments.
create table if not exists public.second_marks (
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  marker_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  total numeric not null check (total >= 0),
  note text check (note is null or char_length(note) <= 500),
  updated_at timestamptz not null default now(),
  primary key (assessment_id, student_id)
);
alter table public.second_marks enable row level security;
drop policy if exists sm_all on public.second_marks;
create policy sm_all on public.second_marks for all to authenticated
  using (public.teaches_assessment(assessment_id))
  with check (public.teaches_assessment(assessment_id) and marker_id = auth.uid());
grant select, insert, update, delete on public.second_marks to authenticated;
notify pgrst, 'reload schema';
