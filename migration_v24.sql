-- Ionaura migration v24: teachers' working hours, shown to parents and students in conversations.
alter table public.profiles add column if not exists work_hours text check (work_hours is null or char_length(work_hours) <= 120);

create or replace function public.set_work_hours(hours text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set work_hours = nullif(trim(left(hours, 120)), '') where id = auth.uid() and role in ('teacher','school');
$$;
revoke all on function public.set_work_hours(text) from public, anon;
grant execute on function public.set_work_hours(text) to authenticated;

-- working hours of the teachers in a conversation the caller can see
create or replace function public.thread_hours(t uuid) returns table(name text, hours text)
language sql stable security definer set search_path = public as $$
  select p.full_name, p.work_hours from public.thread_members m join public.profiles p on p.id = m.user_id
  where m.thread_id = t and p.role = 'teacher' and p.work_hours is not null and p.id <> auth.uid() and public.can_see_thread(t)
  union
  select p.full_name, p.work_hours from public.threads th join public.classes c on c.id = th.class_id join public.profiles p on p.id = c.teacher_id
  where th.id = t and th.kind = 'class' and p.work_hours is not null and p.id <> auth.uid() and public.can_see_thread(t);
$$;
revoke all on function public.thread_hours(uuid) from public, anon;
grant execute on function public.thread_hours(uuid) to authenticated;
notify pgrst, 'reload schema';
