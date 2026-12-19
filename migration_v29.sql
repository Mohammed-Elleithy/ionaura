-- Ionaura migration v29: school library, where teachers share homework sets and links/notes with colleagues.
create table if not exists public.school_library (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  kind text not null check (kind in ('homework','link','note')),
  title text not null check (char_length(title) between 1 and 160),
  description text check (description is null or char_length(description) <= 1000),
  chapter text,
  question_ids text[],
  url text check (url is null or (char_length(url) <= 2000 and url ~* '^https?://')),
  body text check (body is null or char_length(body) <= 8000),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  uses int not null default 0
);
create index if not exists school_library_s on public.school_library (school_id, created_at desc);
alter table public.school_library enable row level security;
drop policy if exists lib_read on public.school_library;
create policy lib_read on public.school_library for select to authenticated using (school_id = public.my_school_id());
drop policy if exists lib_insert on public.school_library;
create policy lib_insert on public.school_library for insert to authenticated
  with check (school_id = public.my_school_id() and created_by = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('teacher','school')));
drop policy if exists lib_delete on public.school_library;
create policy lib_delete on public.school_library for delete to authenticated
  using (school_id = public.my_school_id() and (created_by = auth.uid() or public.school_admin_of() = school_id));
grant select, insert, delete on public.school_library to authenticated;

create or replace function public.library_used(lid uuid) returns void
language sql security definer set search_path = public as $$
  update public.school_library set uses = uses + 1 where id = lid and school_id = public.my_school_id();
$$;
revoke all on function public.library_used(uuid) from public, anon;
grant execute on function public.library_used(uuid) to authenticated;
notify pgrst, 'reload schema';
