-- Ionaura migration v21: teacher comment bank (saved comments to reuse when marking).
create table if not exists public.comment_bank (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 600),
  created_at timestamptz not null default now()
);
create index if not exists comment_bank_t on public.comment_bank (teacher_id, created_at);
alter table public.comment_bank enable row level security;
drop policy if exists cb_own on public.comment_bank;
create policy cb_own on public.comment_bank for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('teacher','school')));
grant select, insert, delete on public.comment_bank to authenticated;
notify pgrst, 'reload schema';
