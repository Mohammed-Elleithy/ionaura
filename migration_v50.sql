-- Ionaura migration v50: behaviour points (the opposite of house points). Private: only the student, their parents, their teachers and the head of their school can see them.
create table if not exists public.behaviour_points (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  school_id uuid references public.schools(id) on delete set null,
  given_by uuid references public.profiles(id) on delete set null,
  given_name text,
  reason text not null check (char_length(reason) between 2 and 80),
  points int not null check (points between 1 and 5),
  note text check (note is null or char_length(note) <= 300),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  removed_by uuid references public.profiles(id) on delete set null
);
create index if not exists bp_student on public.behaviour_points (student_id, created_at desc);
create index if not exists bp_school on public.behaviour_points (school_id, created_at desc);
alter table public.behaviour_points enable row level security;
drop policy if exists bp_read on public.behaviour_points;
create policy bp_read on public.behaviour_points for select to authenticated using (
  (removed_at is null and (student_id = auth.uid() or public.is_parent_of(student_id)))
  or public.teaches_student(student_id)
  or exists (select 1 from public.schools s where s.id = behaviour_points.school_id and s.admin_id = auth.uid() and s.status = 'approved'));
revoke all on public.behaviour_points from anon, authenticated;
grant select on public.behaviour_points to authenticated;

-- each school can keep its own list of reasons: [{"r":"Late to lesson","p":1}, ...]
alter table public.schools add column if not exists behaviour_reasons jsonb;

create or replace function public.give_behaviour(p_students uuid[], p_reason text, p_points int, p_note text default null)
returns int language plpgsql security definer set search_path = public as $$
declare s uuid; me public.profiles; n int := 0; r text := trim(coalesce(p_reason, ''));
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or me.role <> 'teacher' then raise exception 'Only teachers can give behaviour points'; end if;
  if char_length(r) not between 2 and 80 then raise exception 'Choose a reason (up to 80 letters)'; end if;
  if p_points is null or p_points not between 1 and 5 then raise exception 'Points must be from 1 to 5'; end if;
  if coalesce(array_length(p_students, 1), 0) not between 1 and 60 then raise exception 'Choose at least one student'; end if;
  foreach s in array (select array_agg(distinct x) from unnest(p_students) x) loop
    if not coalesce(public.teaches_student(s), false) then raise exception 'You can only give points to students in your own classes'; end if;
    insert into public.behaviour_points (student_id, class_id, school_id, given_by, given_name, reason, points, note)
    select s, p.class_id, (select t.school_id from public.classes c join public.profiles t on t.id = c.teacher_id where c.id = p.class_id), auth.uid(), me.full_name, r, p_points, left(nullif(trim(p_note), ''), 300)
    from public.profiles p where p.id = s;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.give_behaviour(uuid[],text,int,text) from public, anon;
grant execute on function public.give_behaviour(uuid[],text,int,text) to authenticated;

-- taken back by the teacher who gave it, the student's class teacher, or the head of the school. The row stays for the school's record.
create or replace function public.remove_behaviour(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare b public.behaviour_points;
begin
  select * into b from public.behaviour_points where id = p_id and removed_at is null;
  if b.id is null then raise exception 'Not found'; end if;
  if not (b.given_by = auth.uid() or coalesce(public.teaches_student(b.student_id), false)
    or exists (select 1 from public.schools s where s.id = b.school_id and s.admin_id = auth.uid() and s.status = 'approved')) then raise exception 'You cannot remove this'; end if;
  update public.behaviour_points set removed_at = now(), removed_by = auth.uid() where id = p_id;
end $$;
revoke all on function public.remove_behaviour(bigint) from public, anon;
grant execute on function public.remove_behaviour(bigint) to authenticated;

create or replace function public.behaviour_reasons() returns jsonb
language sql stable security definer set search_path = public as $$
  select s.behaviour_reasons from public.schools s where s.status = 'approved' and (s.admin_id = auth.uid() or s.id = (select school_id from public.profiles where id = auth.uid())) limit 1 $$;
revoke all on function public.behaviour_reasons() from public, anon;
grant execute on function public.behaviour_reasons() to authenticated;

create or replace function public.set_behaviour_reasons(p_list jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare x jsonb;
begin
  if not exists (select 1 from public.schools where admin_id = auth.uid() and status = 'approved') then raise exception 'Only the school account can change this list'; end if;
  if p_list is not null then
    if jsonb_typeof(p_list) <> 'array' or jsonb_array_length(p_list) not between 1 and 40 then raise exception 'The list needs 1 to 40 reasons'; end if;
    for x in select * from jsonb_array_elements(p_list) loop
      if char_length(coalesce(trim(x->>'r'), '')) not between 2 and 80 or coalesce((x->>'p') ~ '^[1-5]$', false) = false then raise exception 'Each line needs a reason (up to 80 letters) and points from 1 to 5'; end if;
    end loop;
  end if;
  update public.schools set behaviour_reasons = p_list where admin_id = auth.uid() and status = 'approved';
end $$;
revoke all on function public.set_behaviour_reasons(jsonb) from public, anon;
grant execute on function public.set_behaviour_reasons(jsonb) to authenticated;
notify pgrst, 'reload schema';
