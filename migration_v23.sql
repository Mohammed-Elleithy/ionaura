-- Ionaura migration v23: usage numbers for the owner (counts only, no personal data).
create or replace function public.owner_kpis() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_owner() then raise exception 'Not allowed'; end if;
  select jsonb_build_object(
    'schools', (select count(*) from schools where status = 'approved'),
    'schools_pending', (select count(*) from schools where status = 'pending'),
    'teachers', (select count(*) from profiles where role = 'teacher'),
    'students', (select count(*) from profiles where role = 'student' and not coalesce(hidden, false)),
    'parents', (select count(*) from profiles where role = 'parent'),
    'classes', (select count(*) from classes where not coalesce(archived, false)),
    'active7', (select count(distinct user_id) from attempts where created_at > now() - interval '7 days'),
    'active30', (select count(distinct user_id) from attempts where created_at > now() - interval '30 days'),
    'answers7', (select count(*) from attempts where created_at > now() - interval '7 days'),
    'answers_total', (select count(*) from attempts),
    'homework30', (select count(*) from homework where created_at > now() - interval '30 days'),
    'handins30', (select count(*) from submissions where submitted_at > now() - interval '30 days'),
    'messages30', (select count(*) from messages where created_at > now() - interval '30 days'),
    'signups', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'n', n) order by d), '[]') from (
        select date_trunc('week', created_at)::date d, count(*) n from profiles where created_at > now() - interval '12 weeks' group by 1) x),
    'answers_by_week', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'n', n, 'u', u) order by d), '[]') from (
        select date_trunc('week', created_at)::date d, count(*) n, count(distinct user_id) u from attempts where created_at > now() - interval '12 weeks' group by 1) y),
    'by_school', (select coalesce(jsonb_agg(jsonb_build_object('name', s.name, 'teachers', (select count(*) from profiles p where p.school_id = s.id and p.role = 'teacher'),
        'students', (select count(*) from profiles st join classes c on c.id = st.class_id join profiles t on t.id = c.teacher_id where t.school_id = s.id and st.role = 'student'),
        'active7', (select count(distinct a.user_id) from attempts a join profiles st on st.id = a.user_id join classes c on c.id = st.class_id join profiles t on t.id = c.teacher_id where t.school_id = s.id and a.created_at > now() - interval '7 days'))
        order by s.name), '[]') from schools s where s.status = 'approved')
  ) into r;
  return r;
end $$;
revoke all on function public.owner_kpis() from public, anon;
grant execute on function public.owner_kpis() to authenticated;
notify pgrst, 'reload schema';
