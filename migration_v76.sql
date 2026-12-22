-- Ionaura migration v76: a teacher sets one full exam paper for a whole class.
-- homework row: chapter '__paper', question_ids = [paper 2|4|6, tier x|c, marks, number of questions, minutes, when students see the mark scheme: now|due]
-- class_papers: the paper itself. A student can read it only after pressing Start.  paper_scripts: each student's start time, answers and marks.
create table if not exists public.class_papers (
  homework_id uuid primary key references public.homework(id) on delete cascade,
  marks smallint not null check (marks between 1 and 200),
  mins smallint not null check (mins between 5 and 300),
  items jsonb not null
);
create table if not exists public.paper_scripts (
  homework_id uuid not null references public.homework(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now(),
  handed_at timestamptz,
  answers jsonb,
  marks jsonb,
  score smallint,
  away smallint not null default 0,
  self_marked_at timestamptz,
  marked_at timestamptz,
  marked_by uuid references public.profiles(id) on delete set null,
  primary key (homework_id, user_id)
);
create index if not exists ps_user on public.paper_scripts (user_id);
alter table public.class_papers enable row level security;
alter table public.paper_scripts enable row level security;
drop policy if exists cp_read on public.class_papers;
create policy cp_read on public.class_papers for select to authenticated using (
  exists (select 1 from public.homework h where h.id = homework_id and public.teaches(h.class_id))
  or exists (select 1 from public.paper_scripts s where s.homework_id = class_papers.homework_id and s.user_id = auth.uid()));
drop policy if exists ps_read on public.paper_scripts;
create policy ps_read on public.paper_scripts for select to authenticated using (user_id = auth.uid() or public.teaches_student(user_id));
revoke all on public.class_papers, public.paper_scripts from anon, authenticated;
grant select on public.class_papers, public.paper_scripts to authenticated;

create or replace function public.set_paper(p_class uuid, p_title text, p_due timestamptz, p_publish timestamptz, p_meta text[], p_items jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare hid uuid; t text := left(trim(coalesce(p_title, '')), 100);
begin
  if not coalesce(public.teaches(p_class), false) then raise exception 'Not your class'; end if;
  if cardinality(p_meta) is distinct from 6 or p_meta[1] not in ('2','4','6') or p_meta[2] not in ('x','c') or p_meta[6] not in ('now','due') then raise exception 'Unknown paper'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 200 or length(p_items::text) > 1500000 then raise exception 'This paper cannot be saved'; end if;
  if p_meta[6] = 'due' and p_due is null then raise exception 'Choose a due date first'; end if;
  insert into public.homework (class_id, title, chapter, question_ids, due_at, publish_at, created_by)
    values (p_class, case when t = '' then 'Exam paper' else t end, '__paper', p_meta, p_due, p_publish, auth.uid()) returning id into hid;
  insert into public.class_papers (homework_id, marks, mins, items) values (hid, p_meta[3]::smallint, p_meta[5]::smallint, p_items);
  return hid;
end $$;

-- the clock starts on the server, so closing the page or changing device does not give more time
create or replace function public.start_paper(p_hw uuid) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare s timestamptz;
begin
  if not exists (select 1 from public.homework h join public.profiles p on p.id = auth.uid() and p.role = 'student' and p.class_id = h.class_id
    where h.id = p_hw and h.chapter = '__paper' and (h.publish_at is null or h.publish_at <= now())) then raise exception 'This paper is not open for you'; end if;
  insert into public.paper_scripts (homework_id, user_id) values (p_hw, auth.uid()) on conflict do nothing;
  select started_at into s from public.paper_scripts where homework_id = p_hw and user_id = auth.uid();
  return s;
end $$;

create or replace function public.hand_in_paper(p_hw uuid, p_answers jsonb, p_marks jsonb, p_score int, p_away int) returns void
language plpgsql security definer set search_path = public as $$
declare n int; tot int;
begin
  select marks into tot from public.class_papers where homework_id = p_hw;
  if tot is null then raise exception 'Paper not found'; end if;
  if p_score is null or p_score < 0 or p_score > tot then raise exception 'Unexpected score'; end if;
  if jsonb_typeof(p_answers) is distinct from 'object' or jsonb_typeof(p_marks) is distinct from 'object' or length(p_answers::text) > 3000000 or length(p_marks::text) > 200000 then raise exception 'This paper is too large to hand in'; end if;
  update public.paper_scripts set handed_at = now(), answers = p_answers, marks = p_marks, score = p_score, away = least(greatest(coalesce(p_away, 0), 0), 999)
    where homework_id = p_hw and user_id = auth.uid() and handed_at is null;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'You have already handed in this paper'; end if;
  insert into public.submissions (homework_id, user_id, score, total) values (p_hw, auth.uid(), p_score, tot)
    on conflict (homework_id, user_id) do update set score = excluded.score, total = excluded.total, submitted_at = now();
end $$;

-- the teacher corrects marks at any time; the student may mark their own written answers once, if the teacher allowed it and has not marked the paper yet
create or replace function public.mark_paper(p_hw uuid, p_user uuid, p_marks jsonb, p_score int) returns void
language plpgsql security definer set search_path = public as $$
declare s public.paper_scripts; h public.homework; tot int; t boolean;
begin
  select * into s from public.paper_scripts where homework_id = p_hw and user_id = p_user;
  select * into h from public.homework where id = p_hw;
  if s.user_id is null or s.handed_at is null then raise exception 'This paper has not been handed in'; end if;
  t := coalesce(public.teaches(h.class_id), false);
  if not t then
    if p_user is distinct from auth.uid() then raise exception 'Not your paper'; end if;
    if s.marked_at is not null then raise exception 'Your teacher has already marked this paper'; end if;
    if s.self_marked_at is not null then raise exception 'You have already saved your marks'; end if;
    if h.question_ids[6] = 'due' then raise exception 'Your teacher marks this paper'; end if;
  end if;
  select marks into tot from public.class_papers where homework_id = p_hw;
  if p_score is null or p_score < 0 or p_score > tot then raise exception 'Unexpected score'; end if;
  if jsonb_typeof(p_marks) is distinct from 'object' or length(p_marks::text) > 200000 then raise exception 'Unexpected marks'; end if;
  update public.paper_scripts set marks = p_marks, score = p_score,
    self_marked_at = case when t then self_marked_at else now() end,
    marked_at = case when t then now() else marked_at end, marked_by = case when t then auth.uid() else marked_by end
    where homework_id = p_hw and user_id = p_user;
  update public.submissions set score = p_score where homework_id = p_hw and user_id = p_user;
end $$;

-- the teacher lets one student start again (for example after a computer problem): their answers and mark are removed
create or replace function public.reset_paper(p_hw uuid, p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.homework h where h.id = p_hw and h.chapter = '__paper' and public.teaches(h.class_id)) then raise exception 'Not your class'; end if;
  delete from public.paper_scripts where homework_id = p_hw and user_id = p_user;
  delete from public.submissions where homework_id = p_hw and user_id = p_user;
end $$;

do $$ declare f text; begin
  foreach f in array array['set_paper(uuid,text,timestamptz,timestamptz,text[],jsonb)','start_paper(uuid)','hand_in_paper(uuid,jsonb,jsonb,int,int)','mark_paper(uuid,uuid,jsonb,int)','reset_paper(uuid,uuid)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop; end $$;
notify pgrst, 'reload schema';
