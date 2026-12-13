-- Ionaura migration v7: "what we have covered" per class, calendars (personal, class, school), Vale Verde school calendar

-- 1. topics a class has covered: 'b1' = whole chapter, 'b1|cells' = one topic
alter table public.classes add column if not exists covered text[] not null default '{}';

-- 2. a school account only oversees classes when its administrator really is a school account
create or replace function public.oversees_teacher(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.departments d where d.head_id = auth.uid()
    and (tid = auth.uid() or exists (select 1 from public.department_members m where m.department_id = d.id and m.teacher_id = tid)))
  or exists (select 1 from public.schools s join public.profiles t on t.school_id = s.id join public.profiles a on a.id = s.admin_id
    where s.admin_id = auth.uid() and a.role = 'school' and s.status = 'approved' and t.id = tid and t.role = 'teacher');
$$;

-- 3. calendar events
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('personal','class','school')),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  class_id uuid references public.classes(id) on delete cascade,
  school_id uuid references public.schools(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  kind text not null default 'event' check (kind in ('event','lesson','task','meeting','holiday','exam','deadline','trip')),
  starts_on date not null,
  ends_on date,
  start_time time,
  end_time time,
  repeat_weekly boolean not null default false,
  repeat_until date,
  notes text check (char_length(notes) <= 1000),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  check ((scope = 'personal') or (scope = 'class' and class_id is not null) or (scope = 'school' and school_id is not null)),
  check (ends_on is null or ends_on >= starts_on)
);
create index if not exists cal_owner on public.calendar_events (owner_id, starts_on);
create index if not exists cal_class on public.calendar_events (class_id, starts_on);
create index if not exists cal_school on public.calendar_events (school_id, starts_on);
alter table public.calendar_events enable row level security;

create or replace function public.staff_of_school(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.school_id = sid and p.role in ('teacher','school'))
      or exists (select 1 from public.schools s where s.id = sid and s.admin_id = auth.uid());
$$;
create or replace function public.manages_school_calendar(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_owner() or exists (select 1 from public.schools s where s.id = sid and s.admin_id = auth.uid() and s.status = 'approved');
$$;

drop policy if exists cal_read on public.calendar_events;
create policy cal_read on public.calendar_events for select to authenticated using (
  (scope = 'personal' and owner_id = auth.uid())
  or (scope = 'class' and (public.teaches(class_id) or class_id = public.my_class()))
  or (scope = 'school' and public.staff_of_school(school_id)));
drop policy if exists cal_insert on public.calendar_events;
create policy cal_insert on public.calendar_events for insert to authenticated with check (
  owner_id = auth.uid() and (
    scope = 'personal'
    or (scope = 'class' and public.teaches(class_id))
    or (scope = 'school' and public.manages_school_calendar(school_id))));
drop policy if exists cal_update on public.calendar_events;
create policy cal_update on public.calendar_events for update to authenticated
  using ((scope = 'personal' and owner_id = auth.uid()) or (scope = 'class' and public.teaches(class_id)) or (scope = 'school' and public.manages_school_calendar(school_id)))
  with check ((scope = 'personal' and owner_id = auth.uid()) or (scope = 'class' and public.teaches(class_id)) or (scope = 'school' and public.manages_school_calendar(school_id)));
drop policy if exists cal_delete on public.calendar_events;
create policy cal_delete on public.calendar_events for delete to authenticated
  using ((scope = 'personal' and owner_id = auth.uid()) or (scope = 'class' and public.teaches(class_id)) or (scope = 'school' and public.manages_school_calendar(school_id)));

grant select, insert, update, delete on public.calendar_events to authenticated;
revoke all on public.calendar_events from anon;
do $$ declare f text; begin
  foreach f in array array['public.staff_of_school(uuid)','public.manages_school_calendar(uuid)','public.oversees_teacher(uuid)'] loop
    execute 'revoke all on function '||f||' from public, anon';
    execute 'grant execute on function '||f||' to authenticated';
  end loop; end $$;
notify pgrst, 'reload schema';
