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
