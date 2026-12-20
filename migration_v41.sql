-- Ionaura migration v41: access arrangements (extra time) set by a student's teachers.
create table if not exists public.student_accommodations (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  extra_time_pct int not null default 0 check (extra_time_pct in (0, 25, 50, 100)),
  note text check (note is null or char_length(note) <= 200),
  set_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.student_accommodations enable row level security;

-- uses the existing public.teaches_student(uid) (class teacher or co-teacher)


drop policy if exists acc_read on public.student_accommodations;
create policy acc_read on public.student_accommodations for select to authenticated
  using (student_id = auth.uid() or public.teaches_student(student_id));
grant select on public.student_accommodations to authenticated;

create or replace function public.set_accommodation(p_student uuid, p_pct int, p_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.teaches_student(p_student) then raise exception 'Only the student''s teachers can set this'; end if;
  if p_pct not in (0, 25, 50, 100) then raise exception 'Extra time must be 0, 25, 50 or 100 percent'; end if;
  insert into public.student_accommodations (student_id, extra_time_pct, note, set_by, updated_at)
  values (p_student, p_pct, left(nullif(trim(p_note), ''), 200), auth.uid(), now())
  on conflict (student_id) do update set extra_time_pct = excluded.extra_time_pct, note = excluded.note, set_by = excluded.set_by, updated_at = now();
end $$;
revoke all on function public.set_accommodation(uuid,int,text) from public, anon;
grant execute on function public.set_accommodation(uuid,int,text) to authenticated;
notify pgrst, 'reload schema';
