-- v82: catch-up for absent students. The teacher says who missed which lesson. The student sees what to catch up on; linked parents, the class's teachers and the school can see it too.
create table if not exists public.catchups (
  id bigint generated always as identity primary key,
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  chapter text not null check (chapter ~ '^[a-z0-9]{1,12}$'),
  secs text[] not null default '{}' check (coalesce(array_length(secs, 1), 0) <= 12),
  missed_on date not null default current_date,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (class_id, student_id, chapter, secs, missed_on)
);
create index if not exists catchups_student on public.catchups (student_id, created_at desc);
alter table public.catchups enable row level security;
drop policy if exists cu_read on public.catchups;
create policy cu_read on public.catchups for select to authenticated using (
  student_id = auth.uid() or public.teaches(class_id) or public.is_parent_of(student_id) or public.oversees_class(class_id));
drop policy if exists cu_insert on public.catchups;
create policy cu_insert on public.catchups for insert to authenticated with check (created_by = auth.uid() and public.teaches(class_id) and public.teaches_student(student_id));
drop policy if exists cu_delete on public.catchups;
create policy cu_delete on public.catchups for delete to authenticated using (public.teaches(class_id));
revoke all on public.catchups from anon, public;
grant select, insert, delete on public.catchups to authenticated;
notify pgrst, 'reload schema';
