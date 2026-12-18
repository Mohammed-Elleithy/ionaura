-- Ionaura migration v18: the main teacher of a class can add or remove co-teachers by email.
create or replace function public.add_coteacher(cid uuid, email text) returns text
language plpgsql security definer set search_path = public as $$
declare t uuid; nm text;
begin
  if not exists (select 1 from public.classes where id = cid and teacher_id = auth.uid()) then raise exception 'Only the teacher who owns this class can add co-teachers'; end if;
  select u.id, p.full_name into t, nm from auth.users u join public.profiles p on p.id = u.id
   where lower(u.email) = lower(trim(add_coteacher.email)) and p.role = 'teacher';
  if t is null then raise exception 'No approved teacher account uses that email yet. Ask them to sign up first.'; end if;
  if t = auth.uid() then raise exception 'You already teach this class'; end if;
  insert into public.class_teachers(class_id, teacher_id) values (cid, t) on conflict do nothing;
  return nm;
end $$;
create or replace function public.remove_coteacher(cid uuid, tid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.classes where id = cid and teacher_id = auth.uid()) and tid <> auth.uid() then raise exception 'Only the teacher who owns this class can remove co-teachers'; end if;
  delete from public.class_teachers where class_id = cid and teacher_id = tid;
end $$;
create or replace function public.class_coteachers(cid uuid) returns table(id uuid, full_name text)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name from public.class_teachers ct join public.profiles p on p.id = ct.teacher_id
  where ct.class_id = cid and public.teaches(cid);
$$;
revoke all on function public.add_coteacher(uuid,text), public.remove_coteacher(uuid,uuid), public.class_coteachers(uuid) from public, anon;
grant execute on function public.add_coteacher(uuid,text), public.remove_coteacher(uuid,uuid), public.class_coteachers(uuid) to authenticated;
notify pgrst, 'reload schema';
