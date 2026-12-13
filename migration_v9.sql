-- Ionaura migration v9: each class has a subject (students of non-science classes get a simpler home)
alter table public.classes add column if not exists subject text check (char_length(subject) <= 60);
notify pgrst, 'reload schema';
