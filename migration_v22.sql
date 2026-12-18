-- Ionaura migration v22: fix activity-log trigger; school safeguarding review of reported messages.
-- FIX for v19: the activity-log trigger read fields that some tables do not have (e.g. new.marks on homework),
-- which made UPDATEs on homework, assessments, materials, teacher_requests and message_reports fail.
-- This version reads every field through jsonb, so it works the same on every table.
create or replace function public.audit_trg() returns trigger
language plpgsql security definer set search_path = public as $$
declare n jsonb; o jsonb; t text := tg_table_name; cname text;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if t = 'classes' then
    if tg_op = 'INSERT' then perform public.audit('class created', n->>'name', null);
    elsif tg_op = 'DELETE' then perform public.audit('class deleted', o->>'name', null);
    elsif (n->>'archived') is distinct from (o->>'archived') then
      perform public.audit(case when (n->>'archived')::boolean then 'class archived' else 'class restored' end, n->>'name', null);
    end if;
  elsif t = 'class_teachers' then
    select name into cname from public.classes where id = coalesce(n->>'class_id', o->>'class_id')::uuid;
    perform public.audit(case when tg_op = 'INSERT' then 'co-teacher added' else 'co-teacher removed' end, cname,
      jsonb_build_object('teacher', (select full_name from public.profiles where id = coalesce(n->>'teacher_id', o->>'teacher_id')::uuid)));
  elsif t = 'profiles' then
    if tg_op = 'UPDATE' and (n->>'class_id') is distinct from (o->>'class_id') and n->>'role' = 'student' and auth.uid()::text <> n->>'id' then
      perform public.audit(case when n->>'class_id' is null then 'student removed from class' when o->>'class_id' is null then 'student approved into class' else 'student moved between classes' end,
        n->>'full_name', jsonb_build_object('from', (select name from public.classes where id = (o->>'class_id')::uuid), 'to', (select name from public.classes where id = (n->>'class_id')::uuid)));
    end if;
  elsif t = 'homework' then
    if tg_op = 'DELETE' then perform public.audit('homework deleted', o->>'title', null); end if;
  elsif t = 'materials' then
    if tg_op = 'DELETE' then perform public.audit('material deleted', o->>'title', null); end if;
  elsif t = 'assessments' then
    if tg_op = 'DELETE' then perform public.audit('assessment deleted', o->>'title', null);
    elsif tg_op = 'INSERT' then perform public.audit('assessment created', n->>'title', null); end if;
  elsif t = 'assessment_results' then
    if tg_op = 'UPDATE' and (n->'marks') is distinct from (o->'marks') then
      perform public.audit('marks changed', (select a.title from public.assessments a where a.id = (n->>'assessment_id')::uuid),
        jsonb_build_object('student', (select full_name from public.profiles where id = (n->>'student_id')::uuid)));
    end if;
  elsif t = 'teacher_requests' then
    if tg_op = 'UPDATE' and (n->>'status') is distinct from (o->>'status') then
      perform public.audit('teacher ' || (n->>'status'), n->>'full_name', jsonb_build_object('email', n->>'email'));
    end if;
  elsif t = 'message_reports' then
    if tg_op = 'INSERT' then perform public.audit('message reported', null, jsonb_build_object('message', n->'message_id'));
    elsif tg_op = 'UPDATE' and coalesce((n->>'resolved')::boolean, false) and not coalesce((o->>'resolved')::boolean, false) then
      perform public.audit('report resolved', null, jsonb_build_object('message', n->'message_id', 'note', n->>'resolved_note'));
    end if;
  end if;
  return coalesce(new, old);
exception when others then
  return coalesce(new, old);  -- the activity log must never block a real change
end $$;

alter table public.message_reports add column if not exists resolved_by uuid references public.profiles(id) on delete set null;
alter table public.message_reports add column if not exists resolved_at timestamptz;
alter table public.message_reports add column if not exists resolved_note text check (resolved_note is null or char_length(resolved_note) <= 1000);

-- is the current user the approved school admin for a teacher in the message's conversation?
create or replace function public.school_sees_message(mid bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.messages m
    join public.thread_members tm on tm.thread_id = m.thread_id
    join public.profiles t on t.id = tm.user_id and t.role = 'teacher'
    join public.schools s on s.id = t.school_id and s.admin_id = auth.uid() and s.status = 'approved'
    where m.id = mid)
  or exists (select 1 from public.messages m join public.threads th on th.id = m.thread_id and th.kind = 'class'
    join public.classes c on c.id = th.class_id join public.profiles t on t.id = c.teacher_id
    join public.schools s on s.id = t.school_id and s.admin_id = auth.uid() and s.status = 'approved'
    where m.id = mid);
$$;
revoke all on function public.school_sees_message(bigint) from public, anon;
grant execute on function public.school_sees_message(bigint) to authenticated;

drop policy if exists reports_read on public.message_reports;
create policy reports_read on public.message_reports for select to authenticated using (
  reporter_id = auth.uid() or public.is_owner() or public.school_sees_message(message_id));
drop policy if exists reports_update on public.message_reports;
create policy reports_update on public.message_reports for update to authenticated
  using (public.is_owner() or public.school_sees_message(message_id))
  with check (public.is_owner() or public.school_sees_message(message_id));

-- reviewing a report: records who, when and a note
create or replace function public.review_report(rid bigint, note text) returns void
language plpgsql security definer set search_path = public as $$
declare mid bigint;
begin
  select message_id into mid from public.message_reports where id = rid;
  if mid is null then raise exception 'Report not found'; end if;
  if not (public.is_owner() or public.school_sees_message(mid)) then raise exception 'Not allowed'; end if;
  update public.message_reports set resolved = true, resolved_by = auth.uid(), resolved_at = now(), resolved_note = left(note, 1000) where id = rid;
end $$;
revoke all on function public.review_report(bigint, text) from public, anon;
grant execute on function public.review_report(bigint, text) to authenticated;

-- full detail for the review screen (sender, reporter, conversation)
create or replace function public.report_details() returns table(id bigint, reason text, created_at timestamptz, resolved boolean, resolved_note text, resolved_at timestamptz,
  message_id bigint, body text, sent_at timestamptz, thread_id uuid, sender text, sender_role text, reporter text, reporter_role text)
language sql stable security definer set search_path = public as $$
  select r.id, r.reason, r.created_at, r.resolved, r.resolved_note, r.resolved_at, m.id, m.body, m.created_at, m.thread_id,
         ps.full_name, ps.role, pr.full_name, pr.role
  from public.message_reports r join public.messages m on m.id = r.message_id
  left join public.profiles ps on ps.id = m.sender_id left join public.profiles pr on pr.id = r.reporter_id
  where public.is_owner() or public.school_sees_message(r.message_id)
  order by r.resolved, r.created_at desc limit 200;
$$;
revoke all on function public.report_details() from public, anon;
grant execute on function public.report_details() to authenticated;
notify pgrst, 'reload schema';
