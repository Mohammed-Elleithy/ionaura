-- Ionaura migration v10: co-teachers. A class can have extra teachers with the same rights as its main teacher
-- (used so one person's school account and personal account share the same classes).
create table if not exists public.class_teachers (
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (class_id, teacher_id)
);
alter table public.class_teachers enable row level security;

create or replace function public.teaches(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes where id = cid and teacher_id = auth.uid())
      or exists (select 1 from public.class_teachers where class_id = cid and teacher_id = auth.uid());
$$;
create or replace function public.teaches_student(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = uid and p.class_id is not null and public.teaches(p.class_id));
$$;
create or replace function public.teaches_assessment(aid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.assessments a where a.id = aid and public.teaches(a.class_id));
$$;

drop policy if exists ct_read on public.class_teachers;
create policy ct_read on public.class_teachers for select to authenticated using (teacher_id = auth.uid() or public.teaches(class_id));

drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes for select to authenticated
  using (public.teaches(id) or id = public.my_class());
drop policy if exists classes_update on public.classes;
create policy classes_update on public.classes for update to authenticated
  using (public.teaches(id)) with check (public.teaches(id));

drop policy if exists mat_write on public.materials;
create policy mat_write on public.materials for insert to authenticated with check (teacher_id = auth.uid() and public.teaches(class_id));

create or replace function public.keep_class_owner() returns trigger language plpgsql as $$
begin
  if new.teacher_id is distinct from old.teacher_id and auth.uid() is not null then raise exception 'The main teacher of a class cannot be changed here'; end if;
  return new;
end; $$;
drop trigger if exists keep_class_owner on public.classes;
create trigger keep_class_owner before update on public.classes for each row execute function public.keep_class_owner();

grant select on public.class_teachers to authenticated;
revoke all on public.class_teachers from anon;
notify pgrst, 'reload schema';
