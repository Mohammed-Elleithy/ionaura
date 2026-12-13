-- Ionaura migration v8: teacher subject, class materials (one-click upload), file storage

-- 1. the subject a teacher teaches (free text)
alter table public.profiles add column if not exists subject text check (char_length(subject) <= 60);
create or replace function public.set_my_subject(s text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set subject = nullif(left(trim(s), 60), '') where id = auth.uid();
$$;

-- 2. materials a teacher shares with a class
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  kind text not null default 'file' check (kind in ('file','link','note')),
  path text check (char_length(path) <= 400),
  url text check (char_length(url) <= 1000),
  body text check (char_length(body) <= 4000),
  mime text,
  size bigint,
  due_on date,
  created_at timestamptz not null default now()
);
create index if not exists materials_class on public.materials (class_id, created_at desc);
alter table public.materials enable row level security;
drop policy if exists mat_read on public.materials;
create policy mat_read on public.materials for select to authenticated using (public.teaches(class_id) or class_id = public.my_class());
drop policy if exists mat_write on public.materials;
create policy mat_write on public.materials for insert to authenticated with check (teacher_id = auth.uid() and public.teaches(class_id));
drop policy if exists mat_update on public.materials;
create policy mat_update on public.materials for update to authenticated using (public.teaches(class_id)) with check (public.teaches(class_id));
drop policy if exists mat_delete on public.materials;
create policy mat_delete on public.materials for delete to authenticated using (public.teaches(class_id));

create table if not exists public.material_done (
  material_id uuid not null references public.materials(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (material_id, user_id)
);
alter table public.material_done enable row level security;
drop policy if exists md_read on public.material_done;
create policy md_read on public.material_done for select to authenticated using (
  user_id = auth.uid() or exists (select 1 from public.materials m where m.id = material_id and public.teaches(m.class_id)));
drop policy if exists md_ins on public.material_done;
create policy md_ins on public.material_done for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.materials m where m.id = material_id and m.class_id = public.my_class()));
drop policy if exists md_del on public.material_done;
create policy md_del on public.material_done for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.materials to authenticated;
grant select, insert, delete on public.material_done to authenticated;
revoke all on public.materials, public.material_done from anon;
revoke all on function public.set_my_subject(text) from public, anon;
grant execute on function public.set_my_subject(text) to authenticated;

-- 3. private file storage: files live at <class_id>/<random>-<name>
insert into storage.buckets (id, name, public, file_size_limit)
values ('materials', 'materials', false, 26214400)
on conflict (id) do update set public = false, file_size_limit = 26214400;

drop policy if exists mat_files_read on storage.objects;
create policy mat_files_read on storage.objects for select to authenticated using (
  bucket_id = 'materials' and (
    exists (select 1 from public.classes c where c.id::text = (storage.foldername(name))[1] and public.teaches(c.id))
    or (storage.foldername(name))[1] = public.my_class()::text));
drop policy if exists mat_files_ins on storage.objects;
create policy mat_files_ins on storage.objects for insert to authenticated with check (
  bucket_id = 'materials' and exists (select 1 from public.classes c where c.id::text = (storage.foldername(name))[1] and public.teaches(c.id)));
drop policy if exists mat_files_del on storage.objects;
create policy mat_files_del on storage.objects for delete to authenticated using (
  bucket_id = 'materials' and exists (select 1 from public.classes c where c.id::text = (storage.foldername(name))[1] and public.teaches(c.id)));

notify pgrst, 'reload schema';
