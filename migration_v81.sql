-- v81: teaching plans. One plan for each teacher in each class. The teacher owns it; co-teachers can read it; the school account and department heads can read it;
-- students read it only when the teacher shares it.
create table if not exists public.teaching_plans (
  class_id uuid not null references public.classes(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan jsonb not null check (jsonb_typeof(plan) = 'object' and pg_column_size(plan) < 60000),
  shared boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (class_id, owner_id)
);
create index if not exists teaching_plans_owner on public.teaching_plans (owner_id);
alter table public.teaching_plans enable row level security;
drop policy if exists tp_read on public.teaching_plans;
create policy tp_read on public.teaching_plans for select to authenticated using (
  (owner_id = auth.uid() and public.teaches(class_id))
  or public.teaches(class_id)
  or public.oversees_class(class_id)
  or (shared and class_id = public.my_class()));
drop policy if exists tp_insert on public.teaching_plans;
create policy tp_insert on public.teaching_plans for insert to authenticated with check (owner_id = auth.uid() and public.teaches(class_id));
drop policy if exists tp_update on public.teaching_plans;
create policy tp_update on public.teaching_plans for update to authenticated using (owner_id = auth.uid() and public.teaches(class_id)) with check (owner_id = auth.uid() and public.teaches(class_id));
drop policy if exists tp_delete on public.teaching_plans;
create policy tp_delete on public.teaching_plans for delete to authenticated using (owner_id = auth.uid());
revoke all on public.teaching_plans from anon, public;
grant select, insert, update, delete on public.teaching_plans to authenticated;
create or replace function public.touch_plan() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists touch_plan on public.teaching_plans;
create trigger touch_plan before insert or update on public.teaching_plans for each row execute function public.touch_plan();
notify pgrst, 'reload schema';
