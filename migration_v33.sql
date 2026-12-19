-- Ionaura migration v33: plans and class allowances.
-- Everything here is SWITCHED OFF until the owner turns on billing (app_settings 'billing_enforced' = 'true').
-- Plans:
--   pilot        everything free (now, until July 2027)
--   free         one free teacher allowance per school: 1 class, up to 30 students
--   teacher_pro  paid by a teacher whose school has no Ionaura plan: up to 4 classes, own classes only
--   department   paid by the school: up to 8 classes in total, all its teachers
--   school       paid by the school: unlimited classes, all features
create table if not exists public.app_settings (key text primary key, value text not null);
alter table public.app_settings enable row level security;
drop policy if exists settings_read on public.app_settings;
create policy settings_read on public.app_settings for select to authenticated using (true);
grant select on public.app_settings to authenticated;
insert into public.app_settings(key, value) values ('billing_enforced', 'false') on conflict (key) do nothing;

alter table public.schools add column if not exists plan text not null default 'pilot' check (plan in ('pilot','free','department','school'));
alter table public.schools add column if not exists plan_until date;
alter table public.profiles add column if not exists teacher_plan text not null default 'free' check (teacher_plan in ('free','teacher_pro'));
alter table public.profiles add column if not exists pro_until date;

-- the plan and limits that apply to a teacher right now
create or replace function public.my_allowance(uid uuid default auth.uid()) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p record; s_plan text; s_until date; s_name text; enforced boolean; v_plan text; cls_limit int; stu_limit int; used int; school_used int; first_teacher uuid;
begin
  select coalesce((select value from app_settings where key = 'billing_enforced'), 'false') = 'true' into enforced;
  select * into p from profiles where id = uid;
  if p.school_id is not null then select schools.plan, schools.plan_until, schools.name into s_plan, s_until, s_name from schools where id = p.school_id; end if;
  select count(*) into used from classes c where c.teacher_id = uid and not coalesce(c.archived, false);
  if not enforced or coalesce(s_plan, 'pilot') = 'pilot' then
    v_plan := 'pilot'; cls_limit := null; stu_limit := null;
  elsif s_plan = 'school' and (s_until is null or s_until >= current_date) then
    v_plan := 'school'; cls_limit := null; stu_limit := null;
  elsif s_plan = 'department' and (s_until is null or s_until >= current_date) then
    v_plan := 'department'; stu_limit := null;
    select count(*) into school_used from classes c join profiles t on t.id = c.teacher_id where t.school_id = p.school_id and not coalesce(c.archived, false);
    cls_limit := used + greatest(0, 8 - school_used);
  elsif p.teacher_plan = 'teacher_pro' and (p.pro_until is null or p.pro_until >= current_date) then
    v_plan := 'teacher_pro'; cls_limit := 4; stu_limit := 35;
  else
    v_plan := 'free'; stu_limit := 30;
    -- one free allowance per school: the school's first teacher to create a class holds it
    if p.school_id is not null then
      select c.teacher_id into first_teacher from classes c join profiles t on t.id = c.teacher_id
        where t.school_id = p.school_id order by c.created_at limit 1;
    end if;
    cls_limit := case when first_teacher is null or first_teacher = uid then 1 else 0 end;
  end if;
  return jsonb_build_object('enforced', enforced, 'plan', v_plan, 'classes_used', used, 'classes_limit', cls_limit, 'students_per_class', stu_limit,
    'school_plan', s_plan, 'school_name', s_name);
end $$;
grant execute on function public.my_allowance(uuid) to authenticated;

-- block a new class over the allowance (does nothing while billing is off)
create or replace function public.check_class_allowance() returns trigger
language plpgsql security definer set search_path = public as $$
declare a jsonb;
begin
  a := public.my_allowance(new.teacher_id);
  if (a->>'enforced')::boolean and (a->>'classes_limit') is not null and (a->>'classes_used')::int >= (a->>'classes_limit')::int then
    raise exception 'PLAN_LIMIT: your plan (%) allows % active class(es). Ask your school about the Department or Whole school package, or archive a class.', a->>'plan', a->>'classes_limit';
  end if;
  return new;
end $$;
drop trigger if exists check_class_allowance on public.classes;
create trigger check_class_allowance before insert on public.classes for each row execute function public.check_class_allowance();
notify pgrst, 'reload schema';
