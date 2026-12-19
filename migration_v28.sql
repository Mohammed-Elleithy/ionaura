-- Ionaura migration v28: school-wide shared assessments (e.g. a common Year 10 mock used by every class).
create table if not exists public.school_assessments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  kind text not null default 'mock',
  held_on date,
  questions jsonb not null default '[]'::jsonb,
  boundaries jsonb,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.school_assessments enable row level security;
alter table public.assessments add column if not exists template_id uuid references public.school_assessments(id) on delete set null;

create or replace function public.my_school_id() returns uuid
language sql stable security definer set search_path = public as $$
  select coalesce((select school_id from public.profiles where id = auth.uid() and role in ('teacher','school')),
                  (select id from public.schools where admin_id = auth.uid() and status = 'approved' limit 1));
$$;
grant execute on function public.my_school_id() to authenticated;

drop policy if exists sa_read on public.school_assessments;
create policy sa_read on public.school_assessments for select to authenticated using (school_id = public.my_school_id());
drop policy if exists sa_write on public.school_assessments;
create policy sa_write on public.school_assessments for insert to authenticated with check (school_id = public.my_school_id());
drop policy if exists sa_update on public.school_assessments;
create policy sa_update on public.school_assessments for update to authenticated using (school_id = public.my_school_id() and (created_by = auth.uid() or public.school_admin_of() = school_id));
drop policy if exists sa_delete on public.school_assessments;
create policy sa_delete on public.school_assessments for delete to authenticated using (school_id = public.my_school_id() and (created_by = auth.uid() or public.school_admin_of() = school_id));
grant select, insert, update, delete on public.school_assessments to authenticated;

-- results of a shared assessment by class (no student names), for anyone in that school
create or replace function public.template_results(tid uuid) returns table(class_name text, teacher text, students int, sat int, avg_pct numeric, grades jsonb)
language sql stable security definer set search_path = public as $$
  with t as (select * from public.school_assessments where id = tid and school_id = public.my_school_id()),
  a as (select a.*, (select coalesce(sum((q->>'max')::numeric), 0) from jsonb_array_elements(a.questions) q) mx from public.assessments a join t on a.template_id = t.id),
  r as (select a.id aid, r.total, a.mx from a join public.assessment_results r on r.assessment_id = a.id where not coalesce(r.absent, false) and r.total is not null)
  select c.name, p.full_name, (select count(*) from public.profiles s where s.class_id = c.id and s.role = 'student')::int,
    (select count(*) from r where r.aid = a.id)::int,
    (select round(avg(r.total / nullif(r.mx, 0)) * 100, 1) from r where r.aid = a.id),
    (select coalesce(jsonb_agg(r.total / nullif(r.mx, 0)), '[]') from r where r.aid = a.id)
  from a join public.classes c on c.id = a.class_id left join public.profiles p on p.id = c.teacher_id order by c.name;
$$;
revoke all on function public.template_results(uuid) from public, anon;
grant execute on function public.template_results(uuid) to authenticated;
notify pgrst, 'reload schema';
