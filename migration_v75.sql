-- Ionaura migration v75: "I don't understand". When a student opens the help on a question, the teacher can see which questions were hard and explain them in class.
-- Private: only the student and the teachers of their class. One row per student and question. No effect on marks or points.
create table if not exists public.confusions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter text not null,
  question_id text not null,
  times int not null default 1,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  cleared_at timestamptz,
  primary key (user_id, chapter, question_id)
);
alter table public.confusions enable row level security;
drop policy if exists cf_read on public.confusions;
create policy cf_read on public.confusions for select to authenticated using (user_id = auth.uid() or public.teaches_student(user_id));
revoke all on public.confusions from anon, authenticated;
grant select on public.confusions to authenticated;

create or replace function public.log_confused(p_chapter text, p_qid text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'student') then return; end if;
  if not exists (select 1 from public.question_bank where chapter = p_chapter and qid = p_qid) then return; end if;
  insert into public.confusions as c (user_id, chapter, question_id) values (auth.uid(), p_chapter, p_qid)
  on conflict (user_id, chapter, question_id) do update
    set times = least(c.times + 1, 999), last_at = now(), cleared_at = null
    where c.last_at < now() - interval '1 minute';
end $$;
revoke all on function public.log_confused(text,text) from public, anon;
grant execute on function public.log_confused(text,text) to authenticated;

create or replace function public.class_confused(cid uuid)
returns table (chapter text, question_id text, student_id uuid, times int, last_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.teaches(cid), false) then raise exception 'Not your class'; end if;
  return query select c.chapter, c.question_id, c.user_id, c.times, c.last_at
    from public.confusions c join public.profiles p on p.id = c.user_id
    where p.class_id = cid and p.role = 'student' and not coalesce(p.hidden, false) and c.cleared_at is null and c.last_at > now() - interval '60 days'
    order by c.last_at desc limit 3000;
end $$;
revoke all on function public.class_confused(uuid) from public, anon;
grant execute on function public.class_confused(uuid) to authenticated;

-- the teacher has explained it: the question leaves the list until a student asks for help with it again
create or replace function public.clear_confused(cid uuid, p_chapter text, p_qid text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not coalesce(public.teaches(cid), false) then raise exception 'Not your class'; end if;
  update public.confusions c set cleared_at = now() from public.profiles p
    where p.id = c.user_id and p.class_id = cid and c.chapter = p_chapter and c.question_id = p_qid and c.cleared_at is null;
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.clear_confused(uuid,text,text) from public, anon;
grant execute on function public.clear_confused(uuid,text,text) to authenticated;
notify pgrst, 'reload schema';
