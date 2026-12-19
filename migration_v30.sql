-- Ionaura migration v30: schedule homework to appear for students later.
alter table public.homework add column if not exists publish_at timestamptz;
drop policy if exists homework_read on public.homework;
create policy homework_read on public.homework for select to authenticated
  using ((class_id = public.my_class() and (publish_at is null or publish_at <= now())) or public.teaches(class_id));
drop policy if exists homework_parent_read on public.homework;
create policy homework_parent_read on public.homework for select to authenticated
  using (public.parent_of_class(class_id) and (publish_at is null or publish_at <= now()));
notify pgrst, 'reload schema';
