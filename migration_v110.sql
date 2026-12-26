-- Ionaura migration v110 (26 Dec 2026): teachers can try everything at once, with made-up students. Safe to run more than once.
-- A "trial" teacher gets a practice class of 12 example students (no login, no real person), an example mock and example practice.
-- Until a person approves the teacher, the DATABASE refuses real students, parents, co-teachers, departments and class lists.
alter table public.profiles add column if not exists trial boolean not null default false;
alter table public.profiles add column if not exists sample boolean not null default false;
alter table public.classes add column if not exists sample boolean not null default false;

create or replace function public.is_trial(p_uid uuid) returns boolean language sql stable security definer set search_path to 'public' as $f$
  select coalesce((select trial from public.profiles where id = p_uid), false);
$f$;

create or replace function public.protect_profile() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') and current_setting('triad.approving', true) is distinct from 'yes' then
    if new.role is distinct from old.role then raise exception 'Not allowed to change role'; end if;
    if new.school_id is distinct from old.school_id then raise exception 'Not allowed to change school'; end if;
    if new.trial is distinct from old.trial or new.sample is distinct from old.sample then raise exception 'Not allowed'; end if;
    if (new.class_id is distinct from old.class_id or new.pending_class_id is distinct from old.pending_class_id)
       and current_setting('triad.joining', true) is distinct from 'yes' then
      raise exception 'Use a join code to change class';
    end if;
  end if;
  -- no real student can enter a trial teacher's class, whichever way they come
  if not new.sample and (new.class_id is distinct from old.class_id or new.pending_class_id is distinct from old.pending_class_id)
     and exists (select 1 from public.classes c where c.id in (new.class_id, new.pending_class_id) and public.is_trial(c.teacher_id)) then
    raise exception 'This class is only for trying Ionaura. Real students can join once the teacher is approved.';
  end if;
  return new;
end; $f$;

create or replace function public.trial_guard() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare t text := tg_table_name; msg text := 'You are trying Ionaura with made-up students. Ask for full access to use this with real people.';
begin
  if t = 'classes' then
    if public.is_trial(new.teacher_id) and current_setting('ion.sample', true) is distinct from 'yes' then
      if tg_op = 'INSERT' then raise exception 'You already have a practice class. Ask for full access to create your own classes.'; end if;
      if coalesce(array_length(new.roster, 1), 0) > 0 then raise exception '%', msg; end if;
    end if;
    if tg_op = 'UPDATE' and new.sample is distinct from old.sample and current_setting('ion.sample', true) is distinct from 'yes' then new.sample := old.sample; end if;
    if tg_op = 'INSERT' and new.sample and current_setting('ion.sample', true) is distinct from 'yes' then new.sample := false; end if;
  elsif t = 'class_teachers' then
    if public.is_trial(new.teacher_id) or exists (select 1 from public.classes c where c.id = new.class_id and public.is_trial(c.teacher_id)) then raise exception '%', msg; end if;
  elsif t = 'departments' then if public.is_trial(new.head_id) then raise exception '%', msg; end if;
  elsif t = 'department_members' then if public.is_trial(new.teacher_id) then raise exception '%', msg; end if;
  elsif t = 'parent_links' then if exists (select 1 from public.profiles where id = new.student_id and sample) then raise exception 'This is a made-up student.'; end if;
  elsif t = 'materials' then
    if public.is_trial(new.teacher_id) and (select count(*) from public.materials where teacher_id = new.teacher_id) >= 10 then raise exception 'You can add up to 10 materials while you are trying Ionaura.'; end if;
  end if;
  return new;
end; $f$;
do $$ declare t text; begin
  foreach t in array array['classes','class_teachers','departments','department_members','parent_links','materials'] loop
    execute format('drop trigger if exists trial_guard on public.%I', t);
    execute format('create trigger trial_guard before insert%s on public.%I for each row execute function public.trial_guard()', case when t = 'classes' then ' or update' else '' end, t);
  end loop;
end $$;

-- uploads: at most 10 files while trying
create or replace function public.trial_files_ok() returns boolean language sql stable security definer set search_path to 'public' as $f$
  select not public.is_trial(auth.uid()) or (select count(*) from storage.objects o join public.classes c on c.id::text = (storage.foldername(o.name))[1]
    where o.bucket_id = 'materials' and c.teacher_id = auth.uid()) < 10;
$f$;
drop policy if exists mat_files_ins on storage.objects;
create policy mat_files_ins on storage.objects for insert to authenticated with check (
  bucket_id = 'materials' and public.trial_files_ok()
  and exists (select 1 from public.classes c where c.id::text = (storage.foldername(objects.name))[1] and public.teaches(c.id)));

create or replace function public.trial_cleanup(p_uid uuid) returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  delete from auth.users where id in (select p.id from public.profiles p join public.classes c on c.id = p.class_id where p.sample and c.sample and c.teacher_id = p_uid);
  delete from public.classes where teacher_id = p_uid and sample;
end; $f$;

create or replace function public.start_trial() returns uuid language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare me public.profiles; cid uuid; aid uuid; v uuid; i int; k int; n int := 0; ab numeric; nm text; b record; code text; mk jsonb; tot int; ch text[];
  mx int[] := array[6,4,8,5,7,6,9,5]; g int; ids uuid[] := '{}';
  names text[] := array['Ana Example','Ben Example','Carla Example','Daniel Example','Eva Example','Filipe Example','Grace Example','Hugo Example','Ines Example','James Example','Lara Example','Marco Example'];
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  select * into me from public.profiles where id = auth.uid() for update;
  if me.role = 'teacher' then return (select id from public.classes where teacher_id = me.id order by sample desc, created_at limit 1); end if;
  if me.role <> 'student' or me.class_id is not null or me.pending_class_id is not null or me.managed or me.sample then raise exception 'Student accounts in a class cannot become teachers. Make a new account with your school email.'; end if;
  if exists (select 1 from public.attempts where user_id = me.id) then raise exception 'This account has been used as a student. Make a new account to try Ionaura as a teacher.'; end if;
  if exists (select 1 from public.schools where admin_id = me.id and status <> 'rejected') then raise exception 'This is a school account'; end if;
  if exists (select 1 from public.teacher_requests where user_id = me.id and status = 'rejected') then raise exception 'This account was not approved'; end if;
  perform set_config('triad.approving', 'yes', true); perform set_config('triad.joining', 'yes', true); perform set_config('ion.sample', 'yes', true);
  update public.profiles set role = 'teacher', trial = true, school_id = null where id = me.id;
  loop
    code := 'TRY' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
    exit when not exists (select 1 from public.classes where join_code = code);
  end loop;
  select array_agg(distinct chapter) into ch from public.question_bank where chapter in ('b1','b2','c1','c4','p1','p2');
  insert into public.classes(name, join_code, teacher_id, sample, covered) values (case (select raw_user_meta_data->>'lang' from auth.users where id = me.id) when 'pt' then 'Turma de treino (alunos fictícios)' when 'es' then 'Clase de práctica (alumnos ficticios)' else 'Practice class (made-up students)' end, code, me.id, true, coalesce(ch, '{}')) returning id into cid;
  insert into public.assessments(class_id, title, kind, held_on, questions, created_by)
    values (cid, case (select raw_user_meta_data->>'lang' from auth.users where id = me.id) when 'pt' then 'Exame de exemplo: altere uma nota' when 'es' then 'Examen de ejemplo: cambie una nota' else 'Example mock: change any mark' end, 'mock', current_date - 3, (select jsonb_agg(jsonb_build_object('l', 'Q' || o, 'max', m)) from unnest(mx) with ordinality u(m, o)), me.id) returning id into aid;
  foreach nm in array names loop
    n := n + 1; v := gen_random_uuid(); ab := 0.38 + 0.05 * ((n * 7) % 12);  -- a realistic spread, the same for everyone
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
      values ('00000000-0000-0000-0000-000000000000', v, 'authenticated', 'authenticated', 'x' || replace(v::text, '-', '') || '@students.ionaura.app', '', now(),
              '{"provider":"email","providers":["email"],"sample":true}'::jsonb, jsonb_build_object('full_name', nm), now(), now(), '', '', '', '');
    insert into public.profiles(id, full_name) values (v, nm) on conflict (id) do nothing;
    update public.profiles set role = 'student', full_name = nm, sample = true where id = v;
    update public.profiles set class_id = cid where id = v;
    -- example practice over the last days
    i := 0;
    for b in select chapter, qid, marks from public.question_bank where chapter = any(coalesce(ch, '{}')) and kind = 's' order by md5(chapter || qid || (n % 3)::text) limit 16 loop
      i := i + 1;
      insert into public.attempts(user_id, chapter, question_id, got, out_of, created_at)
        values (v, b.chapter, b.qid, case when ((n * 31 + i * 17) % 100) < ab * 100 + 8 then coalesce(b.marks, 1) else 0 end, coalesce(b.marks, 1), now() - interval '6 days' + (i * 7 + n % 5) * interval '1 hour');
    end loop;
    mk := '[]'::jsonb; tot := 0;
    for k in 1 .. array_length(mx, 1) loop
      g := greatest(0, least(mx[k], round(mx[k] * (ab + ((n * 13 + k * 29) % 41 - 20) / 100.0 - case when k in (3, 7) then 0.18 else 0 end))::int)); mk := mk || to_jsonb(g); tot := tot + g;
    end loop;
    insert into public.assessment_results(assessment_id, student_id, marks, total) values (aid, v, mk, tot);
  end loop;
  perform set_config('ion.sample', '', true); perform set_config('triad.approving', '', true); perform set_config('triad.joining', '', true);
  return cid;
end; $f$;

-- "I am a student, I chose this by mistake"
create or replace function public.end_trial() returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if not public.is_trial(auth.uid()) then raise exception 'Not allowed'; end if;
  perform public.trial_cleanup(auth.uid());
  perform set_config('triad.approving', 'yes', true);
  update public.profiles set role = 'student', trial = false, school_id = null where id = auth.uid();
  delete from public.teacher_requests where user_id = auth.uid() and status = 'pending';
  perform set_config('triad.approving', '', true);
end; $f$;

-- once approved, the teacher can remove the practice class in one click
create or replace function public.remove_practice() returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if auth.uid() is null or public.is_trial(auth.uid()) then raise exception 'Not allowed'; end if;
  perform public.trial_cleanup(auth.uid());
end; $f$;

create or replace function public.request_teacher(school_name text) returns text language plpgsql security definer set search_path to 'public' as $f$
declare e text := public.my_email(); d text := public.email_domain(public.my_email()); sid uuid;
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  if (select role from public.profiles where id = auth.uid()) <> 'student' and not public.is_trial(auth.uid()) then raise exception 'This account is already a teacher or school account'; end if;
  if (select class_id from public.profiles where id = auth.uid()) is not null then raise exception 'Student accounts in a class cannot become teachers. Make a new account with your school email.'; end if;
  if public.is_generic_domain(d) then raise exception 'Teacher accounts need a school email address, not %', d; end if;
  if exists (select 1 from public.teacher_requests where user_id = auth.uid() and status = 'rejected') then raise exception 'This account was not approved'; end if;
  select id into sid from public.schools where status = 'approved' and d = any(domains) limit 1;
  insert into public.teacher_requests(user_id, email, school_id, school_name, full_name, status)
    values (auth.uid(), e, sid, left(coalesce(school_name,''),120), (select full_name from public.profiles where id = auth.uid()), 'pending')
    on conflict (user_id) do update set school_id = excluded.school_id, school_name = excluded.school_name, full_name = excluded.full_name, status = 'pending', created_at = now();
  return case when sid is null then 'owner' else 'school' end;
end; $f$;

create or replace function public.decide_teacher(teacher uuid, approve boolean) returns void language plpgsql security definer set search_path to 'public' as $f$
declare r public.teacher_requests; mys uuid := public.school_admin_of();
begin
  select * into r from public.teacher_requests where user_id = teacher;
  if r.user_id is null then raise exception 'Request not found'; end if;
  if not coalesce(public.is_owner() or (mys is not null and (coalesce(r.school_id = mys, false) or public.email_domain(r.email) = any(coalesce((select s2.domains from public.schools s2 where s2.id = mys), '{}'::text[])))), false) then
    raise exception 'Not allowed'; end if;
  update public.teacher_requests set status = case when approve then 'approved' else 'rejected' end, decided_at = now(), decided_by = auth.uid(),
    school_id = coalesce(r.school_id, mys) where user_id = teacher;
  perform set_config('triad.approving', 'yes', true);
  if approve then
    update public.profiles set role = 'teacher', trial = false, school_id = coalesce(r.school_id, mys) where id = teacher;
  elsif public.is_trial(teacher) then
    perform public.trial_cleanup(teacher);
    update public.profiles set role = 'student', trial = false, school_id = null where id = teacher;
  end if;
end; $f$;

-- the owner's numbers count real people only
do $$ declare d text; begin
  select pg_get_functiondef('public.owner_kpis()'::regprocedure) into d;
  if position('v110' in d) = 0 then
    d := replace(d, $q$from profiles where role = 'teacher')$q$, $q$from profiles where role = 'teacher' and not trial)$q$);
    d := replace(d, $q$role = 'student' and not coalesce(hidden, false)$q$, $q$role = 'student' and not sample and not coalesce(hidden, false)$q$);
    d := replace(d, $q$from attempts where created_at$q$, $q$from attempts where not exists (select 1 from profiles sp where sp.id = user_id and sp.sample) and created_at$q$);
    d := replace(d, $q$(select count(*) from attempts)$q$, $q$(select count(*) from attempts where not exists (select 1 from profiles sp where sp.id = user_id and sp.sample))$q$);
    d := replace(d, $q$from classes where not coalesce(archived, false)$q$, $q$from classes where not sample and not coalesce(archived, false)$q$);
    d := replace(d, $q$from profiles where created_at$q$, $q$from profiles where not sample and created_at$q$);
    d := replace(d, $q$'parents', (select$q$, $q$'trials', (select count(*) from profiles where trial), 'parents', (select$q$);  -- v110
    d := replace(d, E'begin\n', E'begin -- v110\n'); execute d;
  end if;
end $$;

revoke all on function public.trial_cleanup(uuid), public.is_trial(uuid), public.start_trial(), public.end_trial(), public.remove_practice(), public.trial_files_ok(), public.trial_guard() from public, anon, authenticated;
grant execute on function public.start_trial(), public.end_trial(), public.remove_practice(), public.trial_files_ok() to authenticated;
notify pgrst, 'reload schema';
