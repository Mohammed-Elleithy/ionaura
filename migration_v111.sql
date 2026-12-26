-- Ionaura migration v111 (26 Dec 2026): "Fix these gaps". From mock marks to homework on each student's own weakest topics, and a check two weeks later.
-- homework_focus says which chapters one student's homework is about. A student sees only their own row, never a classmate's.
-- Safe to run more than once. Needs v110.
create table if not exists public.homework_focus (
  homework_id uuid not null references public.homework(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete cascade,
  step smallint not null default 1 check (step in (1, 2)),
  chapters text[] not null check (array_length(chapters, 1) between 1 and 5),
  primary key (homework_id, student_id)
);
create index if not exists homework_focus_assessment on public.homework_focus (assessment_id);
create index if not exists homework_focus_student on public.homework_focus (student_id);
alter table public.homework_focus enable row level security;
drop policy if exists hf_read on public.homework_focus;
-- the homework's own rules apply inside "exists", so a student cannot see a check that has not opened yet
create policy hf_read on public.homework_focus for select to authenticated using (
  (student_id = auth.uid() and exists (select 1 from public.homework h where h.id = homework_focus.homework_id))
  or exists (select 1 from public.homework h where h.id = homework_focus.homework_id and public.teaches(h.class_id)));
drop policy if exists hf_insert on public.homework_focus;
create policy hf_insert on public.homework_focus for insert to authenticated with check (
  public.teaches_student(student_id)
  and exists (select 1 from public.homework h join public.profiles p on p.id = homework_focus.student_id
              where h.id = homework_focus.homework_id and h.class_id = p.class_id and h.created_by = auth.uid() and public.teaches(h.class_id))
  and exists (select 1 from public.assessments a join public.homework h on h.class_id = a.class_id where a.id = homework_focus.assessment_id and h.id = homework_focus.homework_id));
revoke all on public.homework_focus from anon, public, authenticated;
grant select, insert on public.homework_focus to authenticated;

-- One call sets the homework and the later check together: all of it or nothing. It runs with the teacher's own rights.
create or replace function public.set_gaps(p_assessment uuid, p_title text, p_check_title text, p_n int, p_due timestamptz, p_check_at timestamptz, p_rows jsonb)
returns uuid language plpgsql security invoker set search_path to 'public' as $f$
declare cid uuid; h1 uuid; h2 uuid; un text[]; n int := greatest(3, least(30, coalesce(p_n, 10)));
begin
  select class_id into cid from public.assessments where id = p_assessment;
  if cid is null or not public.teaches(cid) then raise exception 'Not your class'; end if;
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 then raise exception 'Choose at least one student'; end if;
  select array_agg(distinct c order by c) into un from jsonb_array_elements(p_rows) r, jsonb_array_elements_text(r->'ch') c;
  insert into public.homework(class_id, title, chapter, question_ids, due_at, created_by)
    values (cid, left(p_title, 100), '__personal', array[n::text, 'gaps'] || un, p_due, auth.uid()) returning id into h1;
  insert into public.homework_focus(homework_id, student_id, assessment_id, step, chapters)
    select h1, (r->>'s')::uuid, p_assessment, 1, array(select jsonb_array_elements_text(r->'ch')) from jsonb_array_elements(p_rows) r;
  if p_check_at is not null then
    insert into public.homework(class_id, title, chapter, question_ids, due_at, publish_at, created_by)
      values (cid, left(p_check_title, 100), '__personal', array[least(n, 8)::text, 'gaps'] || un, p_check_at + interval '7 days', p_check_at, auth.uid()) returning id into h2;
    insert into public.homework_focus(homework_id, student_id, assessment_id, step, chapters)
      select h2, (r->>'s')::uuid, p_assessment, 2, array(select jsonb_array_elements_text(r->'ch')) from jsonb_array_elements(p_rows) r;
  end if;
  return h1;
end; $f$;
revoke all on function public.set_gaps(uuid, text, text, int, timestamptz, timestamptz, jsonb) from public, anon;
grant execute on function public.set_gaps(uuid, text, text, int, timestamptz, timestamptz, jsonb) to authenticated;

-- the example mock in a practice class (v110) says which topic each question tests
do $$ declare d text; o text := $q$jsonb_build_object('l', 'Q' || o, 'max', m)$q$; begin
  select pg_get_functiondef('public.start_trial()'::regprocedure) into d;
  if position(o in d) > 0 then
    execute replace(d, o, $q$jsonb_build_object('l', 'Q' || o, 'max', m, 't', (array['b1','b2','c1','c4','p1','p2','b2','c1'])[o])$q$);
  end if;
end $$;
notify pgrst, 'reload schema';
