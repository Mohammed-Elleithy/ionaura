-- Ionaura migration v37: teachers' own question sets (any subject) and homework played as a game.
create table if not exists public.question_sets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  school_id uuid,
  title text not null check (char_length(title) between 1 and 120),
  subject text check (subject is null or char_length(subject) <= 60),
  questions jsonb not null default '[]'::jsonb
    check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) <= 100 and pg_column_size(questions) < 200000),
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists question_sets_owner on public.question_sets(owner_id);
create index if not exists question_sets_school on public.question_sets(school_id) where shared;

create or replace function public.qset_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then new.owner_id := auth.uid(); new.created_at := now(); end if;
  if tg_op = 'UPDATE' then new.owner_id := old.owner_id; new.created_at := old.created_at; end if;
  new.school_id := public.my_school_id();
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists qset_stamp on public.question_sets;
create trigger qset_stamp before insert or update on public.question_sets for each row execute function public.qset_stamp();

alter table public.question_sets enable row level security;
drop policy if exists qs_read on public.question_sets;
create policy qs_read on public.question_sets for select to authenticated
  using (owner_id = auth.uid() or (shared and school_id is not null and school_id = public.my_school_id() and public.is_teacher()));
drop policy if exists qs_insert on public.question_sets;
create policy qs_insert on public.question_sets for insert to authenticated with check (public.is_teacher());
drop policy if exists qs_update on public.question_sets;
create policy qs_update on public.question_sets for update to authenticated using (owner_id = auth.uid());
drop policy if exists qs_delete on public.question_sets;
create policy qs_delete on public.question_sets for delete to authenticated using (owner_id = auth.uid());
grant select, insert, update, delete on public.question_sets to authenticated;

alter table public.homework add column if not exists kind text not null default 'practice';
alter table public.homework drop constraint if exists homework_kind_check;
alter table public.homework add constraint homework_kind_check check (kind in ('practice','game'));

notify pgrst, 'reload schema';
