-- Ionaura migration v27: intervention records (with a target topic) in student notes.
alter table public.student_notes drop constraint if exists student_notes_kind_check;
alter table public.student_notes add constraint student_notes_kind_check
  check (kind in ('note','classwork','behaviour','assessment','parent','report','prediction','intervention'));
alter table public.student_notes add column if not exists topic text check (topic is null or char_length(topic) <= 60);
alter table public.student_notes add column if not exists closed_at timestamptz;
notify pgrst, 'reload schema';
