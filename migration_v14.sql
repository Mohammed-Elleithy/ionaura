-- Ionaura migration v14: pool challenges count each question's FIRST answer during the challenge (must be fully right, not rushed).
create or replace function public.challenge_rows(hid uuid)
returns table(user_id uuid, full_name text, n int, finished_at timestamptz, place int)
language sql stable security definer set search_path = public as $$
  with h as (
    select id, class_id, greatest(1, coalesce(nullif(question_ids[1], '')::int, 100)) as target,
           coalesce(nullif(question_ids[2], '')::timestamptz, created_at) as st, coalesce(due_at, 'infinity'::timestamptz) as en,
           case when question_ids[3] = 'pool' then question_ids[4:] else null end as pool
    from public.homework where id = hid and chapter = '__challenge'
  ),
  s as (select p.id, p.full_name, p.hidden from h join public.profiles p on p.class_id = h.class_id and p.role = 'student'),
  ev as (
    select a.user_id, a.created_at, a.got, a.out_of, a.first_try, coalesce(a.kind, 's') as kd,
           row_number() over (partition by a.user_id, a.chapter, a.question_id order by a.created_at, a.id) as k
    from public.attempts a join s on s.id = a.user_id, h
    where a.created_at >= h.st and a.created_at <= h.en
      and (h.pool is null or a.chapter || '/' || a.question_id = any(h.pool))
      and (h.pool is not null or (a.first_try and coalesce(a.kind, 's') <> 'f'))
  ),
  counted as (
    select user_id, created_at, row_number() over (partition by user_id order by created_at) as rn
    from ev, h
    where (h.pool is not null and k = 1 and kd <> 'f' and got >= out_of)
       or (h.pool is null and ((kd <> 'd' and k = 1) or (kd = 'd' and k <= 10)))
  ),
  tot as (select user_id, count(*)::int as n from counted group by user_id),
  fin as (select c.user_id, c.created_at as finished_at from counted c, h where c.rn = h.target)
  select s.id, s.full_name, least(coalesce(tot.n, 0), (select target from h))::int, fin.finished_at,
         case when fin.finished_at is null then null else (rank() over (order by fin.finished_at nulls last))::int end
  from s left join tot on tot.user_id = s.id left join fin on fin.user_id = s.id;
$$;
revoke all on function public.challenge_rows(uuid) from public, anon, authenticated;
notify pgrst, 'reload schema';
