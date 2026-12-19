-- Ionaura migration v31: optional time limit for homework (minutes).
alter table public.homework add column if not exists time_limit_min int check (time_limit_min is null or time_limit_min between 1 and 300);
notify pgrst, 'reload schema';
