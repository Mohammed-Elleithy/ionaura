-- v83: a teacher can give one mark and one comment to several written answers at once; the student sees the comment.
alter table public.attempts add column if not exists teacher_note text check (char_length(teacher_note) <= 400);
alter table public.attempts add column if not exists teacher_at timestamptz;
drop policy if exists attempts_insert on public.attempts;
create policy attempts_insert on public.attempts for insert to authenticated
  with check (user_id = auth.uid() and teacher_got is null and teacher_note is null and teacher_at is null and got <= out_of);
create or replace function public.set_teacher_marks(p_ids bigint[], p_mark int, p_note text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if coalesce(array_length(p_ids, 1), 0) not between 1 and 100 then raise exception 'Choose between 1 and 100 answers'; end if;
  if p_mark is null and coalesce(trim(p_note), '') = '' then raise exception 'Give a mark or a comment'; end if;
  update public.attempts a set
    teacher_got = case when p_mark is null then a.teacher_got else least(greatest(p_mark, 0), a.out_of) end,
    teacher_note = coalesce(nullif(left(trim(p_note), 400), ''), a.teacher_note),
    teacher_at = now()
  where a.id = any(p_ids) and public.teaches_student(a.user_id);
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Not allowed'; end if;
  return n;
end $$;
revoke all on function public.set_teacher_marks(bigint[], int, text) from public, anon;
grant execute on function public.set_teacher_marks(bigint[], int, text) to authenticated;
notify pgrst, 'reload schema';
