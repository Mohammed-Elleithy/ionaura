-- Ionaura migration v19: archive classes, move students between classes, and a log of staff actions.

-- ===== archive =====
alter table public.classes add column if not exists archived boolean not null default false;

create or replace function public.join_class(code text) returns text
language plpgsql security definer set search_path = public as $$
declare c public.classes; s public.schools; me public.profiles; d text := public.email_domain(public.my_email());
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  select * into me from public.profiles where id = auth.uid();
  if me.role <> 'student' then raise exception 'Only student accounts join classes'; end if;
  if exists (select 1 from public.schools where admin_id = auth.uid() and status <> 'rejected') or exists (select 1 from public.teacher_requests where user_id = auth.uid() and status = 'pending') then
    raise exception 'This account is waiting to be approved as a teacher or school, so it cannot join a class'; end if;
  select * into c from public.classes where upper(join_code) = upper(trim(code));
  if c.id is null then raise exception 'That class code was not found'; end if;
  if c.archived then raise exception 'This class has been archived by its teacher. Ask your teacher for the code of your current class.'; end if;
  if me.class_id = c.id then return c.name; end if;
  select s2.* into s from public.schools s2 join public.profiles t on t.school_id = s2.id where t.id = c.teacher_id and s2.status = 'approved';
  if s.id is not null and s.students_school_email_only and not (d = any(s.domains)) then
    raise exception 'This school only allows student accounts with a school email (%). Please sign up with your school email.', array_to_string(s.domains, ', ');
  end if;
  perform set_config('triad.joining', 'yes', true);
  update public.profiles set pending_class_id = c.id, requested_at = now() where id = auth.uid();
  return c.name;
end; $$;

-- ===== move a student to another class the same teacher teaches =====
create or replace function public.move_student(student uuid, to_class uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.teaches_student(student), false) or not coalesce(public.teaches(to_class), false) then raise exception 'You can only move students between your own classes'; end if;
  if (select archived from public.classes where id = to_class) then raise exception 'That class is archived'; end if;
  perform set_config('triad.joining', 'yes', true);
  update public.profiles set class_id = to_class, pending_class_id = null where id = student and role = 'student';
end; $$;
revoke all on function public.move_student(uuid,uuid) from public, anon;
grant execute on function public.move_student(uuid,uuid) to authenticated;

-- ===== log of staff actions =====
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  actor_name text,
  school_id uuid,
  action text not null,
  target text,
  details jsonb
);
create index if not exists audit_school on public.audit_log (school_id, at desc);
create index if not exists audit_actor on public.audit_log (actor, at desc);
alter table public.audit_log enable row level security;
drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated using (
  actor = auth.uid() or public.is_owner()
  or exists (select 1 from public.schools s join public.profiles a on a.id = auth.uid() and a.role = 'school'
             where s.id = audit_log.school_id and s.admin_id = auth.uid() and s.status = 'approved'));
grant select on public.audit_log to authenticated;
revoke all on public.audit_log from anon;

create or replace function public.audit(action text, target text, details jsonb default null) returns void
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  insert into public.audit_log(actor, actor_name, school_id, action, target, details)
  values (auth.uid(), coalesce(p.full_name, 'System'), p.school_id, action, left(target, 200), details);
end $$;
revoke all on function public.audit(text,text,jsonb) from public, anon, authenticated;

create or replace function public.audit_trg() returns trigger
language plpgsql security definer set search_path = public as $$
declare cname text;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  if tg_table_name = 'classes' then
    if tg_op = 'INSERT' then perform public.audit('class created', new.name, null);
    elsif tg_op = 'DELETE' then perform public.audit('class deleted', old.name, null);
    elsif new.archived is distinct from old.archived then perform public.audit(case when new.archived then 'class archived' else 'class restored' end, new.name, null);
    end if;
  elsif tg_table_name = 'class_teachers' then
    select name into cname from public.classes where id = coalesce(new.class_id, old.class_id);
    perform public.audit(case when tg_op = 'INSERT' then 'co-teacher added' else 'co-teacher removed' end, cname,
      jsonb_build_object('teacher', (select full_name from public.profiles where id = coalesce(new.teacher_id, old.teacher_id))));
  elsif tg_table_name = 'profiles' then
    if new.class_id is distinct from old.class_id and new.role = 'student' and auth.uid() <> new.id then
      perform public.audit(case when new.class_id is null then 'student removed from class' when old.class_id is null then 'student approved into class' else 'student moved between classes' end,
        new.full_name, jsonb_build_object('from', (select name from public.classes where id = old.class_id), 'to', (select name from public.classes where id = new.class_id)));
    end if;
  elsif tg_table_name = 'homework' and tg_op = 'DELETE' then perform public.audit('homework deleted', old.title, null);
  elsif tg_table_name = 'materials' and tg_op = 'DELETE' then perform public.audit('material deleted', old.title, null);
  elsif tg_table_name = 'assessments' then
    if tg_op = 'DELETE' then perform public.audit('assessment deleted', old.title, null);
    elsif tg_op = 'INSERT' then perform public.audit('assessment created', new.title, null); end if;
  elsif tg_table_name = 'assessment_results' and tg_op = 'UPDATE' and new.marks is distinct from old.marks then
    perform public.audit('marks changed', (select a.title from public.assessments a where a.id = new.assessment_id),
      jsonb_build_object('student', (select full_name from public.profiles where id = new.student_id)));
  elsif tg_table_name = 'teacher_requests' and new.status is distinct from old.status then
    perform public.audit('teacher ' || new.status, new.full_name, jsonb_build_object('email', new.email));
  elsif tg_table_name = 'message_reports' then
    if tg_op = 'INSERT' then perform public.audit('message reported', null, jsonb_build_object('message', new.message_id));
    elsif new.resolved and not old.resolved then perform public.audit('report resolved', null, jsonb_build_object('message', new.message_id)); end if;
  end if;
  return coalesce(new, old);
end $$;

do $$ declare t text; begin
  foreach t in array array['classes','class_teachers','profiles','homework','materials','assessments','assessment_results','teacher_requests','message_reports'] loop
    execute format('drop trigger if exists zz_audit on public.%I', t);
    execute format('create trigger zz_audit after insert or update or delete on public.%I for each row execute function public.audit_trg()', t);
  end loop; end $$;

notify pgrst, 'reload schema';
