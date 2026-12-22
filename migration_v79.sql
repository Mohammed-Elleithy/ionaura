-- Ionaura migration v79: answers given without internet keep the time when they were given.
-- The device sends that time. It counts only if it is after the student's previous answer and not in the future, so nobody can claim more answers than fit in real time.
create or replace function public.attempt_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; b record; prev timestamptz; t timestamptz := now();
begin
  select max(created_at) into prev from public.attempts where user_id = new.user_id;
  if new.created_at < now() - interval '15 seconds' and new.created_at > now() - interval '7 days' and (prev is null or new.created_at > prev) then
    t := new.created_at;
  end if;
  new.created_at := t;
  select count(*) into n from public.attempts where user_id = new.user_id and created_at > t - interval '1 minute';
  if n >= 30 then raise exception 'Too many answers in one minute. Slow down and take your time.'; end if;
  select count(*) into n from public.attempts where user_id = new.user_id and created_at > t - interval '1 day';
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
  if new.kind = 'f' or (prev is not null and t - prev < make_interval(secs => b.min_ms / 1000.0)) then
    new.kind := 'f';
  else
    new.kind := b.kind;
  end if;
  return new;
end $$;
notify pgrst, 'reload schema';
