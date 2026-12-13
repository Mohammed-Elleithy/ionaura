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
