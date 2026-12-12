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
