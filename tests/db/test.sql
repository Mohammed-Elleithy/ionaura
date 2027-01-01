-- Database regression test: runs on a fresh database built by tests/db/build.sh.
-- 1) seeds a school, teacher, student, parent, class, homework, assessment, messages
-- 2) every INSERT, UPDATE and DELETE on every public table must work while a user is signed in (catches broken triggers)
-- 3) a few key permission checks (RLS)
\set ON_ERROR_STOP 1
\set QUIET 1
insert into auth.users(id,email) values
 ('11111111-0000-0000-0000-000000000001','head@school.test'),('11111111-0000-0000-0000-000000000002','teacher@school.test'),
 ('11111111-0000-0000-0000-000000000003','kid@gmail.test'),('11111111-0000-0000-0000-000000000004','parent@gmail.test'),
 ('11111111-0000-0000-0000-000000000005','other@gmail.test') on conflict do nothing;
insert into public.schools(id,name,domains,status,admin_id) values ('22222222-0000-0000-0000-000000000001','Test School','{school.test}','approved','11111111-0000-0000-0000-000000000001') on conflict do nothing;
insert into public.profiles(id,full_name,role,school_id) values
 ('11111111-0000-0000-0000-000000000001','Head Admin','school','22222222-0000-0000-0000-000000000001'),
 ('11111111-0000-0000-0000-000000000002','Tina Teacher','teacher','22222222-0000-0000-0000-000000000001'),
 ('11111111-0000-0000-0000-000000000003','Kim Kid','student',null),
 ('11111111-0000-0000-0000-000000000004','Pat Parent','parent',null),
 ('11111111-0000-0000-0000-000000000005','Olly Other','student',null) on conflict (id) do update set role=excluded.role, school_id=excluded.school_id, full_name=excluded.full_name;
insert into public.classes(id,name,join_code,teacher_id) values ('33333333-0000-0000-0000-000000000001','Y10 Test','TEST01','11111111-0000-0000-0000-000000000002');
update public.profiles set class_id='33333333-0000-0000-0000-000000000001' where id='11111111-0000-0000-0000-000000000003';
insert into public.parent_links(parent_id,student_id) values ('11111111-0000-0000-0000-000000000004','11111111-0000-0000-0000-000000000003');
insert into public.homework(id,class_id,title,chapter,question_ids,created_by) values ('44444444-0000-0000-0000-000000000001','33333333-0000-0000-0000-000000000001','HW1','b1','{q1}','11111111-0000-0000-0000-000000000002');
insert into public.assessments(id,class_id,title,questions,created_by) values ('55555555-0000-0000-0000-000000000001','33333333-0000-0000-0000-000000000001','Test 1','[{"l":"1","max":10}]','11111111-0000-0000-0000-000000000002');
insert into public.assessment_results(assessment_id,student_id,marks,total) values ('55555555-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000003','[5]',5);
insert into public.materials(class_id,teacher_id,title,kind,url) values ('33333333-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000002','Notes','link','https://example.org');
insert into public.teacher_requests(user_id,email,school_id,full_name,status) values ('11111111-0000-0000-0000-000000000005','other@school.test','22222222-0000-0000-0000-000000000001','Olly','pending');
insert into public.threads(id,kind,created_by) values ('66666666-0000-0000-0000-000000000001','direct','11111111-0000-0000-0000-000000000002');
insert into public.thread_members(thread_id,user_id) values ('66666666-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000002'),('66666666-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000003');
insert into public.messages(thread_id,sender_id,body) values ('66666666-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000002','Hello');
insert into public.message_reports(message_id,reporter_id,reason) select id,'11111111-0000-0000-0000-000000000003','test' from public.messages limit 1;

select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
-- 2) touch every row of every public table, with a signed-in user, inside a transaction we roll back
do $$ declare t record; n int := 0; begin
  for t in select c.relname from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname='public' and c.relkind='r' loop
    -- real no-op update of every row: fires row triggers
    execute (select format('update public.%I set %I = %I', t.relname, a.attname, a.attname) from pg_attribute a where a.attrelid = ('public.'||t.relname)::regclass and a.attnum > 0 and not a.attisdropped and a.attidentity = '' and a.attgenerated = '' order by a.attnum limit 1);
    n := n + 1;
  end loop;
  raise notice 'updated rows in % tables', n;
end $$;
begin;
do $$ declare t record; begin
  for t in select c.relname from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname='public' and c.relkind='r' and c.relname not in ('app_owners') loop
    execute format('delete from public.%I', t.relname);
  end loop;
end $$;
rollback;

-- 3) permissions
select set_config('request.jwt.claim.role','authenticated',false);
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
do $$ begin
  if (select count(*) from public.assessment_results) > 0 then raise exception 'RLS: outsider can read marks'; end if;
  if (select count(*) from public.messages) > 0 then raise exception 'RLS: outsider can read messages'; end if;
end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin
  if (select count(*) from public.message_reports where resolved) > 0 then null; end if;
  begin perform public.review_report((select id from public.message_reports limit 1),'x'); raise exception 'RLS: student could review a report';
  exception when others then if sqlerrm like 'RLS:%' then raise; end if; end;
end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
update public.homework set title='HW1 edited' where id='44444444-0000-0000-0000-000000000001';
update public.assessments set title='Test 1 edited' where id='55555555-0000-0000-0000-000000000001';
update public.assessment_results set marks='[6]', total=6 where assessment_id='55555555-0000-0000-0000-000000000001';
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000001',false);
do $$ begin
  if (select count(*) from public.report_details()) <> 1 then raise exception 'school admin cannot see the report'; end if;
  perform public.review_report((select id from public.message_reports limit 1),'Checked');
  if not (select resolved from public.message_reports limit 1) then raise exception 'review_report did not resolve'; end if;
end $$;
do $$ begin begin perform public.owner_kpis(); raise exception 'RLS: non-owner read KPIs'; exception when others then if sqlerrm like 'RLS:%' then raise; end if; end; end $$;
select set_config('request.jwt.claim.sub','ca252cf2-b7f9-44be-a4d7-e86bf4260f65',false);
do $$ begin if (public.owner_kpis()->>'students')::int < 1 then raise exception 'owner_kpis wrong'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
select public.set_work_hours('Mon–Fri 8:00–17:00');
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if (select count(*) from public.thread_hours('66666666-0000-0000-0000-000000000001')) <> 1 then raise exception 'student cannot see teacher hours'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
do $$ begin if (select count(*) from public.thread_hours('66666666-0000-0000-0000-000000000001')) <> 0 then raise exception 'RLS: outsider sees hours'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
insert into public.second_marks(assessment_id,student_id,total) values ('55555555-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000003',6);
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if (select count(*) from public.second_marks) <> 0 then raise exception 'RLS: student sees second marks'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
insert into public.student_notes(id,student_id,kind,term,body) values ('77777777-0000-0000-0000-000000000001','11111111-0000-0000-0000-000000000003','report','Term 1','Kim works hard.');
select public.share_report('77777777-0000-0000-0000-000000000001',true);
insert into public.student_notes(student_id,kind,term,body,topic) values ('11111111-0000-0000-0000-000000000003','intervention','Term 1','Catch-up','b1|mag');
update public.student_notes set closed_at=now() where kind='intervention';
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000004',false);
do $$ begin if (select count(*) from public.shared_reports('11111111-0000-0000-0000-000000000003')) <> 1 then raise exception 'parent cannot see shared report'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
do $$ begin if (select count(*) from public.shared_reports('11111111-0000-0000-0000-000000000003')) <> 0 then raise exception 'RLS: outsider sees report'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
insert into public.school_assessments(id,school_id,title,questions) values ('88888888-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000001','Y10 common mock','[{"l":"Total","max":10}]');
update public.assessments set template_id='88888888-0000-0000-0000-000000000001' where id='55555555-0000-0000-0000-000000000001';
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000001',false);
do $$ begin if (select count(*) from public.template_results('88888888-0000-0000-0000-000000000001')) <> 1 then raise exception 'school admin cannot see template results'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if (select count(*) from public.school_assessments) <> 0 then raise exception 'RLS: student sees school assessments'; end if;
 if (select count(*) from public.template_results('88888888-0000-0000-0000-000000000001')) <> 0 then raise exception 'RLS: student sees template results'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
insert into public.school_library(school_id,kind,title,chapter,question_ids,created_by) values ('22222222-0000-0000-0000-000000000001','homework','B1 cells set','b1','{q1,q2}','11111111-0000-0000-0000-000000000002');
select public.library_used((select id from public.school_library limit 1));
do $$ begin if (select uses from public.school_library limit 1) <> 1 then raise exception 'library_used failed'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if (select count(*) from public.school_library) <> 0 then raise exception 'RLS: student sees library'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
insert into public.homework(class_id,title,chapter,question_ids,created_by,time_limit_min) values ('33333333-0000-0000-0000-000000000001','Timed','b1','{q1}','11111111-0000-0000-0000-000000000002',30);
insert into public.homework(class_id,title,chapter,question_ids,created_by,publish_at) values ('33333333-0000-0000-0000-000000000001','Later','b1','{q1}','11111111-0000-0000-0000-000000000002',now()+interval '2 days');
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if exists (select 1 from public.homework where title='Later') then raise exception 'RLS: student sees scheduled homework early'; end if;
 if not exists (select 1 from public.homework where title like 'HW1%') then raise exception 'student cannot see published homework'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
insert into public.feedback(body,rating,quote_ok,show_as) values ('The challenge was fun',5,true,'Kim K.');
do $$ begin if (select show_as from public.feedback limit 1) is not null then raise exception 'student name kept'; end if; end $$;
update public.feedback set published=true;
do $$ begin if (select count(*) from public.public_testimonials()) <> 0 then raise exception 'RLS: student published own quote'; end if; end $$;
select set_config('request.jwt.claim.sub','ca252cf2-b7f9-44be-a4d7-e86bf4260f65',false);
update public.feedback set published=true;
do $$ begin if (select count(*) from public.public_testimonials()) <> 1 then raise exception 'owner could not publish'; end if; end $$;
-- live games: host and own students can play, outsiders cannot
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
insert into public.games(code,mode,class_id) values ('ABC123','quickfire','33333333-0000-0000-0000-000000000001');
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if not public.can_play('abc123') then raise exception 'student cannot play'; end if;
 if (public.game_info('ABC123')->>'mode') <> 'quickfire' then raise exception 'game_info'; end if; end $$;
select set_config('realtime.topic','game:ABC123',false);
insert into realtime.messages(topic,extension,payload) values ('game:ABC123','broadcast','{}');
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
do $$ begin if public.can_play('ABC123') or public.game_info('ABC123') is not null then raise exception 'RLS: outsider can play'; end if;
 begin insert into realtime.messages(topic,extension,payload) values ('game:ABC123','broadcast','{}'); raise exception 'RLS: outsider sent'; exception when insufficient_privilege then null; when others then if sqlerrm like 'RLS:%' then raise; end if; end; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
-- plans: off by default, then a quick check with billing switched on
select set_config('request.jwt.claim.role','',false), set_config('request.jwt.claim.sub','',false);
insert into auth.users(id,email) values ('11111111-0000-0000-0000-000000000006','second@school.test') on conflict do nothing;
insert into public.profiles(id,full_name,role,school_id) values ('11111111-0000-0000-0000-000000000006','Sam Second','teacher','22222222-0000-0000-0000-000000000001') on conflict (id) do update set role='teacher', school_id=excluded.school_id;
insert into public.classes(name,join_code,teacher_id) values ('Off check','OFF001','11111111-0000-0000-0000-000000000006');
update public.app_settings set value='true' where key='billing_enforced';
update public.schools set plan='free' where id='22222222-0000-0000-0000-000000000001';
do $$ begin
  begin insert into public.classes(name,join_code,teacher_id) values ('Over','OVR001','11111111-0000-0000-0000-000000000006'); raise exception 'LIMIT NOT APPLIED';
  exception when others then if sqlerrm not like 'PLAN_LIMIT%' then raise; end if; end;
end $$;
update public.schools set plan='school' where id='22222222-0000-0000-0000-000000000001';
insert into public.classes(name,join_code,teacher_id) values ('Paid','PAI001','11111111-0000-0000-0000-000000000006');
update public.app_settings set value='false' where key='billing_enforced';
update public.schools set plan='pilot';
do $$ begin if not exists(select 1 from pg_constraint where conname='games_mode_check' and pg_get_constraintdef(oid) like '%mystery%') then raise exception 'games mode check missing new modes'; end if; end $$;
-- question sets: teachers own them; students cannot read or write
set role authenticated;
select set_config('request.jwt.claim.role','authenticated',false);
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
insert into public.question_sets(title,questions,owner_id) values ('Set A','[{"p":"Q","o":["a","b"],"a":0}]','11111111-0000-0000-0000-000000000005');
do $$ begin if (select owner_id from public.question_sets where title='Set A') <> '11111111-0000-0000-0000-000000000002' then raise exception 'qset owner not forced'; end if;
 if (select school_id from public.question_sets where title='Set A') is distinct from '22222222-0000-0000-0000-000000000001' then raise exception 'qset school not stamped'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if exists(select 1 from public.question_sets) then raise exception 'RLS: student reads qsets'; end if;
 begin insert into public.question_sets(title) values ('nope'); raise exception 'RLS: student wrote qset'; exception when insufficient_privilege then null; when others then if sqlerrm like 'RLS:%' then raise; end if; end; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
do $$ begin begin update public.homework set kind='nope'; raise exception 'homework kind unchecked'; exception when check_violation then null; end; end $$;
-- Challenge 2: create, join, answer (checked on the server), chest, finish
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
create temp table tg as select public.game_create2('treasure','33333333-0000-0000-0000-000000000001','T',null,'[{"p":"a","o":["x","y"],"a":1},{"p":"b","o":["x","y"],"a":0},{"p":"c","o":["x","y"],"a":0}]') j;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
do $$ begin if (public.game_join((select j->>'code' from tg),null,3)->>'error') is null then raise exception 'outsider joined'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ declare r jsonb; c text := (select j->>'code' from tg); begin
  r := public.game_join(c,'Brave Atom',3); if not (r->>'ok')::boolean then raise exception 'join failed %', r; end if;
  if jsonb_typeof(public.game_status(c,true)->'questions')='array' then raise exception 'questions visible in lobby'; end if;
  if (public.game_answer(c,0,1)->>'over') is null then raise exception 'answer accepted in lobby'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
select public.game_start((select (j->>'id')::uuid from tg), 5);
do $$ begin if (select count(*) from public.game_players where game_id=(select (j->>'id')::uuid from tg))<>1 then raise exception 'host cannot see players'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ declare r jsonb; c text := (select j->>'code' from tg); begin
  r := public.game_status(c,true); if jsonb_array_length(r->'questions')<>3 or (r->'questions'->0) ? 'a' then raise exception 'questions leak answers %', r; end if;
  if (public.game_chest(c)->>'error') is null then raise exception 'chest without answer'; end if;
  r := public.game_answer(c,0,1); if not (r->>'ok')::boolean or not (r->>'pending')::boolean then raise exception 'right answer not marked %', r; end if;
  if (public.game_answer(c,0,1)->>'wait') is null then raise exception 'same question twice'; end if;
  r := public.game_chest(c); if r ? 'error' then raise exception 'chest %', r; end if;
  if (public.game_chest(c)->>'error') is null then raise exception 'second chest'; end if;
  if exists(select 1 from public.game_pools) then raise exception 'RLS: student reads pool'; end if; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
select public.game_finish((select (j->>'id')::uuid from tg));
do $$ begin if not exists(select 1 from public.game_results where game_id=(select (j->>'id')::uuid from tg) and correct=1) then raise exception 'results not saved'; end if; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
-- Challenge 2: race winner, power plant, boss damage
set role authenticated;
do $$ declare m text; r jsonb; c text; gid uuid; begin
 foreach m in array array['race','power','boss'] loop
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
  r := public.game_create2(m,'33333333-0000-0000-0000-000000000001',null,'{"goal":2}','[{"p":"a","o":["x","y"],"a":1},{"p":"b","o":["x","y"],"a":0},{"p":"c","o":["x","y"],"a":0}]');
  c := r->>'code'; gid := (r->>'id')::uuid;
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false); perform public.game_join(c,null,1);
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false); perform public.game_start(gid,5);
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
  r := public.game_answer(c,0,1);
  if m='power' then if (r->'st'->>'bal')::int<>10 then raise exception 'power bal %',r; end if;
    if (public.game_buy(c,'solar')->>'error') is null then raise exception 'bought without energy'; end if; end if;
  if m='boss' then if (r->>'hp')::int <> 2150 then raise exception 'boss not hit %',r; end if; end if;
  if m='race' then perform pg_sleep(1); r := public.game_answer(c,1,0);
    if (public.game_status(c)->'shared'->>'winner') is null then raise exception 'race winner not set %',r; end if; end if;
 end loop; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
-- Challenge: Code Breaker and Deep Sea Lab
set role authenticated;
do $$ declare r jsonb; c text; gid uuid; m text; begin
 foreach m in array array['hack','fish'] loop
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
  r := public.game_create2(m,'33333333-0000-0000-0000-000000000001',null,'{}','[{"p":"a","o":["x","y"],"a":1,"r":"b1/q1"},{"p":"b","o":["x","y"],"a":0},{"p":"c","o":["x","y"],"a":0}]');
  c := r->>'code'; gid := (r->>'id')::uuid;
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false); perform public.game_join(c,null,1);
  if m='hack' then if (public.game_setpw(c,'proton')->>'ok') is null then raise exception 'setpw'; end if;
    if (public.game_setpw(c,'hello')->>'error') is null then raise exception 'setpw accepts any word'; end if; end if;
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false); perform public.game_start(gid,5);
  perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
  if (public.game_status(c,true)->'questions'->0->>'r') <> 'b1/q1' then raise exception 'figure reference missing'; end if;
  r := public.game_answer(c,0,1); if not (r->>'pending')::boolean then raise exception '% not pending %',m,r; end if;
  if m='hack' then r := public.game_chip(c); if r->>'kind' = 'hack' then raise exception 'hack with nobody to hack'; end if;
  else r := public.game_cast(c); if r->>'fish' is null then raise exception 'cast %',r; end if;
    if (public.game_cast(c)->>'error') is null then raise exception 'second cast'; end if; end if;
 end loop; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
-- students without email: add, log in with the code, lockout, reset
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
create temp table tms as select public.add_students('33333333-0000-0000-0000-000000000001', array['Maria Silva','  João   Pereira ','']) j;
grant select on tms to anon;
do $$ declare j jsonb := (select j from tms); r jsonb; u text := j->0->>'username'; c text := j->0->>'code'; begin
  if jsonb_array_length(j) <> 2 then raise exception 'add_students count %', j; end if;
  if u !~ '^maria[0-9]{4}$' or (j->1->>'username') !~ '^joao[0-9]{4}$' then raise exception 'usernames %', j; end if;
  if (select class_id from public.profiles where id = (j->0->>'user_id')::uuid) <> '33333333-0000-0000-0000-000000000001' then raise exception 'not in class'; end if;
  if jsonb_array_length(public.managed_list('33333333-0000-0000-0000-000000000001')) <> 2 then raise exception 'managed_list'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
select set_config('request.jwt.claim.sub','',false);
set role anon;
do $$ declare j jsonb := (select j from tms); r jsonb; u text := j->0->>'username'; c text := j->0->>'code'; k int; begin
  r := public.student_login(u, lower(c), 'test'); if r ? 'error' then raise exception 'login with right code failed %', r; end if;
  if (r->>'password') is null or length(r->>'password') < 20 then raise exception 'no strong password'; end if;
  perform set_config('test.em', r->>'email', false); perform set_config('test.pw', r->>'password', false);
  for k in 1..5 loop r := public.student_login(u, 'WRONG1', 'test'); end loop;
  r := public.student_login(u, c, 'test'); if (r->>'error') not like 'Too many%' then raise exception 'no lockout %', r; end if;
  r := public.student_login('nobody1234', 'AAAAAA'); if (r->>'error') is null then raise exception 'unknown user'; end if;
end $$;
do $$ begin begin perform public.add_students('33333333-0000-0000-0000-000000000001', array['X']); raise exception 'anon added'; exception when insufficient_privilege then null; end; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
do $$ begin if (select encrypted_password from auth.users where email = current_setting('test.em')) <> crypt(current_setting('test.pw'), (select encrypted_password from auth.users where email = current_setting('test.em'))) then raise exception 'password not set'; end if; end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
do $$ begin if exists (select 1 from public.managed_students) then raise exception 'RLS: outsider sees managed students'; end if;
  begin perform public.reset_student_code(((select j from tms)->0->>'user_id')::uuid); raise exception 'outsider reset'; exception when others then if sqlerrm like 'outsider%' then raise; end if; end; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
do $$ declare j jsonb := (select j from tms); r jsonb; begin
  r := public.reset_student_code((j->0->>'user_id')::uuid);
  if (select locked_until from public.managed_students where user_id = (j->0->>'user_id')::uuid) is not null then raise exception 'reset kept lock'; end if;
  perform public.delete_managed_student((j->1->>'user_id')::uuid);
  if exists (select 1 from public.profiles where id = (j->1->>'user_id')::uuid) then raise exception 'not deleted'; end if; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
-- access arrangements: teacher sets, student reads own, outsider cannot
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
select public.set_accommodation('11111111-0000-0000-0000-000000000003', 25, 'Reading support');
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
do $$ begin if (select extra_time_pct from public.student_accommodations where student_id='11111111-0000-0000-0000-000000000003') <> 25 then raise exception 'student cannot read own'; end if;
  begin perform public.set_accommodation('11111111-0000-0000-0000-000000000003', 100, null); raise exception 'student set own extra time'; exception when others then if sqlerrm like 'student set%' then raise; end if; end; end $$;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
do $$ begin if exists (select 1 from public.student_accommodations) then raise exception 'RLS: outsider reads accommodations'; end if; end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
-- behaviour points: teacher gives, student + parent + head read, other students cannot; removal hides it from the family but keeps the record
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
select public.give_behaviour(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Late to lesson', 1, null);
select public.give_behaviour(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Unsafe in the lab', 3, 'Ran with a beaker');
do $$ declare u text; n int; begin
 if (select count(*) from public.behaviour_points) <> 2 then raise exception 'teacher cannot read behaviour'; end if;
 foreach u in array array['1','3','4'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  select count(*) into n from public.behaviour_points; if n <> 2 then raise exception 'behaviour: user % sees % rows', u, n; end if; end loop;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
 if exists (select 1 from public.behaviour_points) then raise exception 'RLS: outsider reads behaviour points'; end if;
 foreach u in array array['3','4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  begin perform public.give_behaviour(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Hacked', 5, null); raise exception 'BAD give by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.remove_behaviour((select max(id) from public.behaviour_points)); raise exception 'BAD remove by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin insert into public.behaviour_points(student_id,reason,points) values ('11111111-0000-0000-0000-000000000003','x y',1); raise exception 'BAD direct insert'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.set_behaviour_reasons('[{"r":"Late","p":1}]'); raise exception 'BAD reasons by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 begin perform public.give_behaviour(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Too many', 9, null); raise exception 'BAD points'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform public.remove_behaviour((select min(id) from public.behaviour_points));
 if (select count(*) from public.behaviour_points) <> 2 then raise exception 'record lost'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
 if (select count(*) from public.behaviour_points) <> 1 then raise exception 'removed point still shown to student'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000001',false);
 perform public.set_behaviour_reasons('[{"r":"Late","p":1},{"r":"Phone","p":2}]');
 begin perform public.set_behaviour_reasons('[{"r":"Late","p":7}]'); raise exception 'BAD list'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 if jsonb_array_length(public.behaviour_reasons()) <> 2 then raise exception 'teacher does not get the school list'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
-- SCHOOL ISOLATION: a second school's head, teacher and student must see nothing of the first school
select set_config('request.jwt.claim.sub','',false); select set_config('request.jwt.claim.role','',false);
insert into auth.users(id,email) values ('aaaaaaaa-0000-0000-0000-000000000001','head@other.test'),('aaaaaaaa-0000-0000-0000-000000000002','teach@other.test'),('aaaaaaaa-0000-0000-0000-000000000003','kidb@gmail.test') on conflict do nothing;
insert into public.schools(id,name,domains,status,admin_id) values ('bbbbbbbb-0000-0000-0000-000000000001','Other School','{other.test}','approved','aaaaaaaa-0000-0000-0000-000000000001') on conflict do nothing;
insert into public.profiles(id,full_name,role,school_id) values ('aaaaaaaa-0000-0000-0000-000000000001','B Head','school','bbbbbbbb-0000-0000-0000-000000000001'),('aaaaaaaa-0000-0000-0000-000000000002','B Teacher','teacher','bbbbbbbb-0000-0000-0000-000000000001'),('aaaaaaaa-0000-0000-0000-000000000003','B Kid','student',null)
 on conflict (id) do update set role=excluded.role, school_id=excluded.school_id, full_name=excluded.full_name;
set role authenticated;
do $$ declare u text; t record; n int; bad text := ''; begin
 foreach u in array array['aaaaaaaa-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000002','aaaaaaaa-0000-0000-0000-000000000003'] loop
  perform set_config('request.jwt.claim.sub',u,false);
  for t in select c.relname from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname='public' and c.relkind in ('r','v') order by 1 loop
   begin execute format('select count(*) from public.%I',t.relname) into n; exception when insufficient_privilege then n:=0; end;
   if t.relname in ('app_settings','question_bank') then continue; -- shared by every school, holds no personal data
   end if;
   if t.relname='schools' then execute 'select count(*) from public.schools where id <> ''bbbbbbbb-0000-0000-0000-000000000001''' into n; end if;
   if t.relname='profiles' then execute 'select count(*) from public.profiles where coalesce(school_id::text,'''') <> ''bbbbbbbb-0000-0000-0000-000000000001'' and id::text <> current_setting(''request.jwt.claim.sub'')' into n; end if;
   if n>0 then bad := bad || right(u,1)||':'||t.relname||'='||n||' '; end if;
  end loop; end loop;
 if bad <> '' then raise exception 'SCHOOL ISOLATION LEAK: %', bad; end if;
 -- server functions must refuse the other school's data too
 perform set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000002',false);
 if jsonb_array_length(public.managed_list('33333333-0000-0000-0000-000000000001')) <> 0 then raise exception 'managed_list leaks across schools'; end if;
 begin perform public.add_students('33333333-0000-0000-0000-000000000001', array['Intruder']); raise exception 'LEAK add_students'; exception when others then if sqlerrm like 'LEAK%' then raise; end if; end;
 begin perform public.set_accommodation('11111111-0000-0000-0000-000000000003', 100, null); raise exception 'LEAK set_accommodation'; exception when others then if sqlerrm like 'LEAK%' then raise; end if; end;
 begin perform public.give_behaviour(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Leak', 1, null); raise exception 'LEAK give_behaviour'; exception when others then if sqlerrm like 'LEAK%' then raise; end if; end;
 begin perform public.student_signout_all('11111111-0000-0000-0000-000000000003'); raise exception 'LEAK signout'; exception when others then if sqlerrm like 'LEAK%' then raise; end if; end;
 perform set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000003',false);
 if (public.game_join('TEST01', null, 1)->>'error') is null then raise exception 'LEAK game_join'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);

-- "I don't understand" log: the student and their teacher see it, nobody else; clearing hides it from the teacher's list
set role authenticated;
do $$ declare u text; c uuid := (select class_id from public.profiles where id = '11111111-0000-0000-0000-000000000003'); ch text; q text; begin
 select chapter, qid into ch, q from public.question_bank limit 1;
 if ch is null then raise exception 'question bank is empty in the test database'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
 perform public.log_confused(ch, q); perform public.log_confused(ch, q); perform public.log_confused('zz', 'not-a-question');
 if (select count(*) from public.confusions) <> 1 or (select times from public.confusions) <> 1 then raise exception 'log wrong'; end if;
 c := (select class_id from public.profiles where id = '11111111-0000-0000-0000-000000000003');
 begin perform public.class_confused(c); raise exception 'BAD student reads the class list'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 begin insert into public.confusions(user_id, chapter, question_id) values ('11111111-0000-0000-0000-000000000003','b1','x'); raise exception 'BAD direct insert'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 foreach u in array array['4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  if exists (select 1 from public.confusions) then raise exception 'RLS: user % reads confusions', u; end if;
  begin perform public.class_confused(c); raise exception 'BAD class list by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.clear_confused(c, ch, q); raise exception 'BAD clear by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 if (select count(*) from public.class_confused(c)) <> 1 then raise exception 'teacher does not see it'; end if;
 if public.clear_confused(c, ch, q) <> 1 then raise exception 'not cleared'; end if;
 if (select count(*) from public.class_confused(c)) <> 0 then raise exception 'still listed'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);

-- full papers for a class: hidden until Start, one hand-in, marks capped, only the teacher corrects, outsiders and parents see nothing
set role authenticated;
do $$ declare c uuid := '33333333-0000-0000-0000-000000000001'; k uuid := '11111111-0000-0000-0000-000000000003'; h uuid; h2 uuid; u text; s1 timestamptz; begin
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 h := public.set_paper(c, 'Mock paper 4', null, null, array['4','x','120','40','120','now'], '[{"r":"b1/c1"}]');
 h2 := public.set_paper(c, 'Later', now() + interval '3 days', now() + interval '1 day', array['2','x','40','40','45','due'], '[{"r":"b1/c1"}]');
 begin perform public.set_paper(c, 'x', null, null, array['9','x','1','1','45','now'], '[{}]'); raise exception 'BAD paper number'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 foreach u in array array['3','4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  if exists (select 1 from public.class_papers) then raise exception 'user % reads the paper before the start', u; end if;
  begin perform public.set_paper(c, 'x', null, null, array['4','x','120','40','120','now'], '[{}]'); raise exception 'BAD set by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 foreach u in array array['4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  begin perform public.start_paper(h); raise exception 'BAD start by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 perform set_config('request.jwt.claim.sub',k::text,false);
 begin perform public.start_paper(h2); raise exception 'BAD start before publish'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 begin perform public.hand_in_paper(h, '{}', '{}', 5, 0); raise exception 'BAD hand-in without start'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 s1 := public.start_paper(h); perform pg_sleep(0.05); if public.start_paper(h) <> s1 then raise exception 'clock restarted'; end if;
 if (select count(*) from public.class_papers) <> 1 then raise exception 'student cannot read the started paper'; end if;
 begin perform public.hand_in_paper(h, '{}', '{}', 121, 0); raise exception 'BAD score'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 begin perform public.mark_paper(h, k, '{}', 100); raise exception 'BAD mark before hand-in'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform public.hand_in_paper(h, '{"a":1}', '{"a":{"got":1}}', 50, 2);
 begin perform public.hand_in_paper(h, '{}', '{}', 90, 0); raise exception 'BAD second hand-in'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 if (select score from public.submissions where homework_id = h) <> 50 then raise exception 'no submission'; end if;
 perform public.mark_paper(h, k, '{}', 60);
 begin perform public.mark_paper(h, k, '{}', 120); raise exception 'BAD second self-mark'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 begin update public.paper_scripts set score = 120; raise exception 'BAD direct update'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 foreach u in array array['4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  if exists (select 1 from public.paper_scripts) or exists (select 1 from public.class_papers) then raise exception 'user % reads scripts', u; end if;
  begin perform public.mark_paper(h, k, '{}', 1); raise exception 'BAD mark by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.reset_paper(h, k); raise exception 'BAD reset by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 if (select count(*) from public.paper_scripts) <> 1 then raise exception 'teacher cannot read scripts'; end if;
 perform public.mark_paper(h, k, '{}', 72);
 if (select score from public.submissions where homework_id = h) <> 72 or (select marked_at from public.paper_scripts) is null then raise exception 'teacher mark not saved'; end if;
 perform public.reset_paper(h, k);
 if exists (select 1 from public.paper_scripts) or exists (select 1 from public.submissions where homework_id = h) then raise exception 'not reset'; end if;
 delete from public.homework where id in (h, h2);
 if exists (select 1 from public.class_papers) then raise exception 'paper left behind'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);

-- live polls: class only, totals hidden until shown, one vote each, closed polls refuse votes
set role authenticated;
do $$ declare c uuid := '33333333-0000-0000-0000-000000000001'; p uuid; p2 uuid; j jsonb; u text; begin
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 p := public.poll_open(c, 'own', 'Which gas?', '["O2","CO2","N2"]', 1, null, null);
 begin perform public.poll_open(c, 'own', 'x', '["a","b"]', 4, null, null); raise exception 'BAD right answer'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 foreach u in array array['3','4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  if exists (select 1 from public.polls) then raise exception 'user % reads polls table', u; end if;
  begin perform public.poll_open(c, 'tf', 'x', '["a","b"]', null, null, null); raise exception 'BAD open by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.poll_state(p); raise exception 'BAD state by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.poll_set(p, 'closed', true); raise exception 'BAD set by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 foreach u in array array['4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  if public.my_poll() is not null then raise exception 'outsider % sees the poll', u; end if;
  begin perform public.poll_vote(p, 0); raise exception 'BAD vote by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
 j := public.my_poll(); if j->>'question' <> 'Which gas?' or j->>'right' is not null or j->>'counts' is not null then raise exception 'poll leaks the answer: %', j; end if;
 perform public.poll_vote(p, 0); perform public.poll_vote(p, 1);
 begin perform public.poll_vote(p, 3); raise exception 'BAD choice'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 if public.poll_state(p)->'counts' <> '[0,1,0]' then raise exception 'wrong totals %', public.poll_state(p); end if;
 perform public.poll_set(p, 'closed', true);
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
 j := public.my_poll(); if j->'counts' <> '[0,1,0]' or (j->>'right')::int <> 1 then raise exception 'results not shown %', j; end if;
 begin perform public.poll_vote(p, 0); raise exception 'BAD vote after close'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 p2 := public.poll_open(c, 'own', 'Which gas?', '["O2","CO2","N2"]', 1, null, p);
 if public.poll_state(p2)->'prev' <> '[0,1,0]' then raise exception 'first vote missing'; end if;
 perform public.poll_delete(p); perform public.poll_delete(p2);
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);

-- teams in Ionaura Challenge
do $$ declare c uuid := '33333333-0000-0000-0000-000000000001'; k uuid := '11111111-0000-0000-0000-000000000003'; gid uuid; j jsonb; begin
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 gid := (public.game_create2('treasure', c, 'Teams', '{"teams":3}', '[{"p":"a","o":["x","y"],"a":1},{"p":"b","o":["x","y"],"a":0},{"p":"c","o":["x","y"],"a":0}]')->>'id')::uuid;
 insert into public.game_players(game_id, user_id, name, score) select gid, id, 'P', 100 from public.profiles where id::text like '11111111-0000-0000-0000-00000000000%' and id not in (k, '11111111-0000-0000-0000-000000000002');
 perform set_config('request.jwt.claim.sub', k::text, false);
 perform public.game_join((select code from public.games where id = gid), null, 1); perform public.game_join((select code from public.games where id = gid), 'Nick', 2);
 if (select max(n) - min(n) from (select count(*) n from public.game_players where game_id = gid group by team) x) > 1 or exists (select 1 from public.game_players where game_id = gid and team is null) then raise exception 'teams are not balanced'; end if;
 j := public.game_status((select code from public.games where id = gid), false);
 if j->'me'->>'team' is null or jsonb_array_length(j->'teams') <> 3 then raise exception 'player does not see the teams %', j; end if;
 if (public.game_set_team(gid, k, 1)->>'error') is null then raise exception 'student changed the team'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 perform public.game_set_team(gid, k, 2); if (select team from public.game_players where game_id = gid and user_id = k) <> 2 then raise exception 'not moved'; end if;
 if (public.game_set_team(gid, k, 3)->>'error') is null then raise exception 'team outside the range'; end if;
 perform public.game_set_team(gid, null, null); perform public.game_start(gid, 3);
 if (public.game_set_team(gid, k, 1)->>'error') is null then raise exception 'team changed after the start'; end if;
 delete from public.games where id = gid;
 gid := (public.game_create2('treasure', c, 'Solo', '{}', '[{"p":"a","o":["x","y"],"a":1},{"p":"b","o":["x","y"],"a":0},{"p":"c","o":["x","y"],"a":0}]')->>'id')::uuid;
 insert into public.game_players(game_id, user_id, name) values (gid, k, 'P'); if (select team from public.game_players where game_id = gid) is not null then raise exception 'team without teams'; end if; delete from public.games where id = gid;
end $$;

-- answers given offline keep their own time, but cannot be in the future, before the previous answer, or closer together than a person can answer
do $$ declare k uuid := '11111111-0000-0000-0000-000000000005'; q record; q2 record; q3 record; r record; begin
 delete from public.attempts where user_id = k;
 select * into q from public.question_bank where kind <> 'd' order by chapter, qid limit 1; select * into q2 from public.question_bank where kind <> 'd' order by chapter, qid offset 1 limit 1; select * into q3 from public.question_bank where kind <> 'd' order by chapter, qid offset 2 limit 1;
 insert into public.attempts(user_id, chapter, question_id, got, out_of, created_at) values (k, q.chapter, q.qid, 0, 1, now() - interval '2 hours') returning * into r;
 if abs(extract(epoch from now() - interval '2 hours' - r.created_at)) > 1 or r.kind = 'f' then raise exception 'offline time not kept %', r; end if;
 insert into public.attempts(user_id, chapter, question_id, got, out_of, created_at) values (k, q2.chapter, q2.qid, 0, 1, now() - interval '2 hours' + interval '100 milliseconds') returning * into r;
 if r.kind <> 'f' then raise exception 'too fast offline answer counted'; end if;
 insert into public.attempts(user_id, chapter, question_id, got, out_of, created_at) values (k, q3.chapter, q3.qid, 0, 1, now() - interval '3 days') returning * into r;
 if r.created_at < now() - interval '1 minute' then raise exception 'time before the previous answer accepted'; end if;
 insert into public.attempts(user_id, chapter, question_id, got, out_of, created_at) values (k, q3.chapter, q3.qid, 0, 1, now() + interval '3 days') returning * into r;
 if r.created_at > now() + interval '1 second' then raise exception 'future time accepted'; end if;
 delete from public.attempts where user_id = k;
end $$;

-- house points given by a teacher: same rules as behaviour points, separate records
-- behaviour points: teacher gives, student + parent + head read, other students cannot; removal hides it from the family but keeps the record
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
select public.give_house(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Late to lesson', 1, null);
select public.give_house(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Unsafe in the lab', 3, 'Ran with a beaker');
do $$ declare u text; n int; begin
 if (select count(*) from public.house_awards) <> 2 then raise exception 'teacher cannot read behaviour'; end if;
 foreach u in array array['1','3','4'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  select count(*) into n from public.house_awards; if n <> 2 then raise exception 'behaviour: user % sees % rows', u, n; end if; end loop;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
 if exists (select 1 from public.house_awards) then raise exception 'RLS: outsider reads behaviour points'; end if;
 foreach u in array array['3','4','5'] loop perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-00000000000'||u,false);
  begin perform public.give_house(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Hacked', 5, null); raise exception 'BAD give by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.remove_house((select max(id) from public.house_awards)); raise exception 'BAD remove by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin insert into public.house_awards(student_id,reason,points) values ('11111111-0000-0000-0000-000000000003','x y',1); raise exception 'BAD direct insert'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
  begin perform public.set_house_reasons('[{"r":"Late","p":1}]'); raise exception 'BAD reasons by %', u; exception when others then if sqlerrm like 'BAD%' then raise; end if; end; end loop;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 begin perform public.give_house(array['11111111-0000-0000-0000-000000000003']::uuid[], 'Too many', 9, null); raise exception 'BAD points'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform public.remove_house((select min(id) from public.house_awards));
 if (select count(*) from public.house_awards) <> 2 then raise exception 'record lost'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
 if (select count(*) from public.house_awards) <> 1 then raise exception 'removed point still shown to student'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000001',false);
 perform public.set_house_reasons('[{"r":"Late","p":1},{"r":"Phone","p":2}]');
 begin perform public.set_house_reasons('[{"r":"Late","p":7}]'); raise exception 'BAD list'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000002',false);
 if jsonb_array_length(public.house_reasons()) <> 2 then raise exception 'teacher does not get the school list'; end if;
end $$;

-- v81 teaching plans
do $$ declare t uuid:='11111111-0000-0000-0000-000000000002'; cid uuid; n int; begin
 perform set_config('request.jwt.claim.sub',t::text,false);
 select id into cid from public.classes where teacher_id=t order by created_at limit 1;
 insert into public.teaching_plans(class_id,owner_id,plan) values (cid,t,'{"v":1}');
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000001',false);
 select count(*) into n from public.teaching_plans; if n<>1 then raise exception 'school cannot read the plan'; end if;
 update public.teaching_plans set plan='{"v":9}'; get diagnostics n=row_count; if n<>0 then raise exception 'school changed a plan'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
 if exists(select 1 from public.teaching_plans) then raise exception 'student sees a plan that is not shared'; end if;
 perform set_config('request.jwt.claim.sub',t::text,false); update public.teaching_plans set shared=true where class_id=cid;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000003',false);
 if (select class_id from public.profiles where id='11111111-0000-0000-0000-000000000003')=cid and not exists(select 1 from public.teaching_plans) then raise exception 'student cannot see a shared plan'; end if;
 begin insert into public.teaching_plans(class_id,owner_id,plan) values (cid,'11111111-0000-0000-0000-000000000003','{}'); raise exception 'BAD student writes a plan'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 delete from public.teaching_plans; get diagnostics n=row_count; if n<>0 then raise exception 'student deleted a plan'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
 if exists(select 1 from public.teaching_plans) then raise exception 'outsider reads a plan'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000004',false);
 if exists(select 1 from public.teaching_plans) then raise exception 'parent reads a plan'; end if;
end $$;

-- v82 catch-up
do $$ declare t uuid:='11111111-0000-0000-0000-000000000002'; k uuid:='11111111-0000-0000-0000-000000000003'; cid uuid; n int; begin
 select class_id into cid from public.profiles where id=k;
 perform set_config('request.jwt.claim.sub',t::text,false);
 if cid is null or not public.teaches(cid) then raise notice 'catch-up: student is in another class, insert part skipped'; return; end if;
 insert into public.catchups(class_id,student_id,chapter,secs) values (cid,k,'b2','{osm}');
 begin insert into public.catchups(class_id,student_id,chapter,secs) values (cid,'11111111-0000-0000-0000-000000000005','b2','{osm}'); raise exception 'BAD stranger'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 perform set_config('request.jwt.claim.sub',k::text,false);
 if (select count(*) from public.catchups)<>1 then raise exception 'student cannot see the catch-up'; end if;
 begin insert into public.catchups(class_id,student_id,chapter,secs,created_by) values (cid,k,'b3','{}',k); raise exception 'BAD student insert'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 delete from public.catchups; get diagnostics n=row_count; if n<>0 then raise exception 'student deleted it'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000005',false);
 if exists(select 1 from public.catchups) then raise exception 'outsider reads a catch-up'; end if;
 perform set_config('request.jwt.claim.sub','11111111-0000-0000-0000-000000000001',false);
 if not exists(select 1 from public.catchups) then raise exception 'school cannot read'; end if;
 perform set_config('request.jwt.claim.sub',t::text,false); delete from public.catchups; get diagnostics n=row_count; if n<>1 then raise exception 'teacher cannot delete'; end if;
end $$;

-- v83 one mark and comment for many answers
do $$ declare t uuid:='11111111-0000-0000-0000-000000000002'; k uuid:='11111111-0000-0000-0000-000000000003'; o uuid:='11111111-0000-0000-0000-000000000005'; a bigint; b bigint; n int; begin
 perform set_config('request.jwt.claim.sub',k::text,false);
 insert into public.attempts(user_id,chapter,question_id,got,out_of,kind) values (k,'b2','q3',1,3,'l') returning id into a;
 perform set_config('request.jwt.claim.sub',o::text,false);
 insert into public.attempts(user_id,chapter,question_id,got,out_of,kind) values (o,'b2','q3',1,3,'l') returning id into b;
 perform set_config('request.jwt.claim.sub',t::text,false);
 select public.set_teacher_marks(array[a,b],9,'Good start. Say why.') into n; if n<>1 then raise exception 'marked % answers, one is not in the class', n; end if;
 if (select teacher_got from public.attempts where id=a)<>3 then raise exception 'mark is not capped'; end if;
 perform set_config('request.jwt.claim.sub',k::text,false);
 if (select teacher_note from public.attempts where id=a)<>'Good start. Say why.' then raise exception 'student cannot read the comment'; end if;
 begin perform public.set_teacher_marks(array[a],3,'x'); raise exception 'BAD student marks'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
 begin insert into public.attempts(user_id,chapter,question_id,got,out_of,kind,teacher_note) values (k,'b2','q4',1,1,'l','fake'); raise exception 'BAD fake comment'; exception when others then if sqlerrm like 'BAD%' then raise; end if; end;
end $$;

-- v100: class files and question pictures. Each teacher reaches only the files of their own classes, whatever the class is called.
reset role;
select set_config('request.jwt.claim.sub','',false);
begin;
insert into auth.users(id,email) values ('aaaaaaaa-1000-0000-0000-000000000001','a@v100.test'),('bbbbbbbb-1000-0000-0000-000000000001','b@v100.test'),('cccccccc-1000-0000-0000-000000000001','s@v100.test') on conflict do nothing;
update public.profiles set role='teacher' where id in ('aaaaaaaa-1000-0000-0000-000000000001','bbbbbbbb-1000-0000-0000-000000000001');
insert into public.classes(id,name,teacher_id,join_code) values ('aaaaaaaa-1000-0000-0000-00000000000c','A','aaaaaaaa-1000-0000-0000-000000000001','V100AA'),('bbbbbbbb-1000-0000-0000-00000000000c','B','bbbbbbbb-1000-0000-0000-000000000001','V100BB');
update public.profiles set class_id='aaaaaaaa-1000-0000-0000-00000000000c' where id='cccccccc-1000-0000-0000-000000000001';
insert into storage.objects(bucket_id,name) values ('materials','bbbbbbbb-1000-0000-0000-00000000000c/secret.pdf'),('question-images','b1/x.jpg');
grant select, insert, update, delete on storage.objects to authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-1000-0000-0000-000000000001',true), set_config('request.jwt.claim.role','authenticated',true);
set local role authenticated;
do $$ declare n int; begin
  insert into storage.objects(bucket_id,name) values ('materials','aaaaaaaa-1000-0000-0000-00000000000c/mine.pdf');
  begin insert into storage.objects(bucket_id,name) values ('materials','bbbbbbbb-1000-0000-0000-00000000000c/x.pdf'); raise exception 'FAIL v100: upload to another class'; exception when insufficient_privilege then null; end;
  update public.classes set name='aaaaaaaa-1000-0000-0000-00000000000c/x' where id='aaaaaaaa-1000-0000-0000-00000000000c';
  select count(*) into n from storage.objects where bucket_id='materials'; if n <> 1 then raise exception 'FAIL v100: teacher sees % class files, expected 1', n; end if;
  delete from storage.objects where name like 'bbbbbbbb-1000%'; get diagnostics n = row_count; if n <> 0 then raise exception 'FAIL v100: deleted another class file'; end if;
  begin insert into storage.objects(bucket_id,name) values ('question-images','b1/y.jpg'); raise exception 'FAIL v100: teacher changed a shared picture'; exception when insufficient_privilege then null; end;
  delete from storage.objects where bucket_id='question-images'; get diagnostics n = row_count; if n <> 0 then raise exception 'FAIL v100: teacher deleted a shared picture'; end if;
  begin perform public.my_allowance('bbbbbbbb-1000-0000-0000-000000000001'); raise exception 'FAIL v100: read another plan'; exception when raise_exception then if sqlerrm like 'FAIL%' then raise; end if; end;
  perform public.my_allowance();
end $$;
select set_config('request.jwt.claim.sub','cccccccc-1000-0000-0000-000000000001',true);
do $$ declare n int; begin
  select count(*) into n from storage.objects where bucket_id='materials'; if n <> 1 then raise exception 'FAIL v100: student sees % class files, expected 1', n; end if;
  begin insert into storage.objects(bucket_id,name) values ('materials','aaaaaaaa-1000-0000-0000-00000000000c/s.pdf'); raise exception 'FAIL v100: student uploaded'; exception when insufficient_privilege then null; end;
end $$;
rollback;
select 'v100 file access ok';

-- v110: teacher trial. Everything works with made-up students; no real person can be reached until approval.
reset role;
select set_config('request.jwt.claim.sub','',false), set_config('request.jwt.claim.role','',false);
begin;
insert into auth.users(id,email,raw_user_meta_data) values
 ('aaaaaaaa-1100-0000-0000-000000000001','new@v110school.test','{"want":"teacher","full_name":"New Teacher"}'),('aaaaaaaa-1100-0000-0000-000000000002','kid@v110.test','{"full_name":"Real Kid"}'),
 ('aaaaaaaa-1100-0000-0000-000000000003','par@v110.test','{"want":"parent"}'),('aaaaaaaa-1100-0000-0000-000000000004','real@v110.test','{}'),('aaaaaaaa-1100-0000-0000-000000000005','t@gmail.com','{"want":"teacher"}');
update public.profiles set role='teacher' where id='aaaaaaaa-1100-0000-0000-000000000004';
insert into public.classes(id,name,teacher_id,join_code) values ('aaaaaaaa-1100-0000-0000-00000000000c','Real','aaaaaaaa-1100-0000-0000-000000000004','V110RR');
create or replace function pg_temp.must_fail(q text, what text) returns void language plpgsql as $f$ begin begin execute q; exception when others then return; end; raise exception 'FAIL v110: allowed: %', what; end $f$;
create or replace function pg_temp.be(u text) returns void language sql as $f$ select set_config('request.jwt.claim.sub',u,true), set_config('request.jwt.claim.role','authenticated',true); select null::void; $f$;
grant select, insert, update, delete on storage.objects to authenticated;
select pg_temp.be('aaaaaaaa-1100-0000-0000-000000000001'); set local role authenticated;
do $$ declare c uuid; n int; code text; a record; begin
  c := public.start_trial();
  if (select role||trial::text from public.profiles where id=auth.uid()) <> 'teachertrue' then raise exception 'FAIL v110: not a trial teacher'; end if;
  select count(*) into n from public.profiles where class_id=c; if n <> 12 then raise exception 'FAIL v110: % example students', n; end if;
  select count(*) into n from public.attempts; if n < 100 then raise exception 'FAIL v110: only % example answers', n; end if;
  if (select count(distinct total) from public.assessment_results) < 6 then raise exception 'FAIL v110: example marks all alike'; end if;
  if exists (select 1 from public.assessment_results r join public.assessments s on s.id=r.assessment_id where r.total > 50 or jsonb_array_length(r.marks) <> jsonb_array_length(s.questions)) then raise exception 'FAIL v110: marks do not fit'; end if;
  if public.start_trial() <> c then raise exception 'FAIL v110: started twice'; end if;
  if exists (select 1 from public.classes where id <> c) then raise exception 'FAIL v110: sees other classes'; end if;
  update public.assessment_results set total = 11 where student_id = (select id from public.profiles where class_id=c limit 1);
  perform pg_temp.must_fail(format('select public.add_students(%L, array[''Real Name''])', c), 'typing real students');
  perform pg_temp.must_fail(format('update public.classes set roster=array[''Real Name''] where id=%L', c), 'class list');
  perform pg_temp.must_fail('insert into public.classes(name,teacher_id,join_code) values (''x'',auth.uid(),''V110XX'')', 'second class');
  perform pg_temp.must_fail(format('select public.add_coteacher(%L,''real@v110.test'')', c), 'co-teacher');
  perform pg_temp.must_fail('insert into public.departments(name,head_id,join_code) values (''d'',auth.uid(),''V110DD'')', 'department');
  perform pg_temp.must_fail('update public.profiles set trial=false where id=auth.uid()', 'ending the trial by hand');
  perform pg_temp.must_fail('select public.remove_practice()', 'remove_practice in trial');
  perform pg_temp.must_fail('select public.trial_cleanup(''aaaaaaaa-1100-0000-0000-000000000004'')', 'cleanup of another teacher');
  for n in 1..10 loop insert into storage.objects(bucket_id,name) values ('materials', c||'/f'||n||'.pdf'); end loop;
  perform pg_temp.must_fail(format('insert into storage.objects(bucket_id,name) values (''materials'',%L)', c||'/f11.pdf'), '11th file');
  perform set_config('ion.t', (select join_code from public.classes where id=c), true); perform set_config('ion.c', c::text, true); perform set_config('ion.s', (select id::text from public.profiles where class_id=c limit 1), true);
end $$;
select pg_temp.be('aaaaaaaa-1100-0000-0000-000000000002');
select pg_temp.must_fail(format('select public.join_class(%L)', current_setting('ion.t')), 'a real student joining');
select pg_temp.be('aaaaaaaa-1100-0000-0000-000000000004');
select pg_temp.must_fail(format('select public.add_coteacher(%L,%L)','aaaaaaaa-1100-0000-0000-00000000000c','new@v110school.test'), 'trial teacher added to a real class');
reset role;
select pg_temp.must_fail(format('insert into public.parent_links values (%L,%L)','aaaaaaaa-1100-0000-0000-000000000003',current_setting('ion.s')), 'parent of a made-up student');
select pg_temp.be((select u.id::text from auth.users u where public.email_domain(u.email) is not null and u.id in (select admin_id from public.schools) limit 1));
-- approval lifts the limits and keeps the teacher's work
select set_config('triad.approving','yes',true); update public.profiles set trial=false where id='aaaaaaaa-1100-0000-0000-000000000001'; select set_config('triad.approving','',true);
select pg_temp.be('aaaaaaaa-1100-0000-0000-000000000002'); set local role authenticated;
select public.join_class(current_setting('ion.t'));
select pg_temp.be('aaaaaaaa-1100-0000-0000-000000000001');
do $$ begin insert into public.classes(name,teacher_id,join_code) values ('Mine',auth.uid(),'V110MM'); perform public.remove_practice();
  if (select count(*) from public.classes) <> 1 then raise exception 'FAIL v110: practice class not removed'; end if; end $$;
-- a personal email can try too, and can go back to being a student
select pg_temp.be('aaaaaaaa-1100-0000-0000-000000000005');
do $$ begin perform public.start_trial(); perform pg_temp.must_fail('select public.request_teacher(''x'')','full access with a personal email'); perform public.end_trial();
  if (select role||trial::text from public.profiles where id=auth.uid()) <> 'studentfalse' then raise exception 'FAIL v110: end_trial'; end if; end $$;
reset role;
do $$ begin if exists (select 1 from public.profiles where sample) or exists (select 1 from auth.users where raw_app_meta_data ? 'sample') then raise exception 'FAIL v110: example students left behind'; end if;
  if not exists (select 1 from public.profiles where id='aaaaaaaa-1100-0000-0000-000000000002') then raise exception 'FAIL v110: cleanup deleted a real student'; end if; end $$;
rollback;
select 'v110 teacher trial ok';

-- v111: Fix these gaps. Each student sees only their own topics; nobody else's teacher or class can set or read them.
reset role;
select set_config('request.jwt.claim.sub','',false), set_config('request.jwt.claim.role','',false);
begin;
insert into auth.users(id,email) select ('aaaaaaaa-1110-0000-0000-00000000000'||n)::uuid,'g'||n||'@v111.test' from generate_series(1,5) n;
update public.profiles set role='teacher' where id in ('aaaaaaaa-1110-0000-0000-000000000001','aaaaaaaa-1110-0000-0000-000000000002');
insert into public.classes(id,name,teacher_id,join_code) values ('aaaaaaaa-1110-0000-0000-00000000000a','A','aaaaaaaa-1110-0000-0000-000000000001','V111AA'),('aaaaaaaa-1110-0000-0000-00000000000b','B','aaaaaaaa-1110-0000-0000-000000000002','V111BB');
update public.profiles set class_id='aaaaaaaa-1110-0000-0000-00000000000a' where id in ('aaaaaaaa-1110-0000-0000-000000000003','aaaaaaaa-1110-0000-0000-000000000004');
update public.profiles set class_id='aaaaaaaa-1110-0000-0000-00000000000b' where id='aaaaaaaa-1110-0000-0000-000000000005';
insert into public.assessments(id,class_id,title,questions,created_by) values ('aaaaaaaa-1110-0000-0000-0000000000aa','aaaaaaaa-1110-0000-0000-00000000000a','M','[]','aaaaaaaa-1110-0000-0000-000000000001');
create or replace function pg_temp.must_fail(q text, what text) returns void language plpgsql as $f$ begin begin execute q; exception when others then return; end; raise exception 'FAIL v111: allowed: %', what; end $f$;
create or replace function pg_temp.be(u text) returns void language sql as $f$ select set_config('request.jwt.claim.sub',u,true), set_config('request.jwt.claim.role','authenticated',true); select null::void; $f$;
create or replace function pg_temp.g(rows text) returns uuid language sql as $f$ select public.set_gaps('aaaaaaaa-1110-0000-0000-0000000000aa','T','C',10,now()+interval '7 days',now()+interval '21 days',rows::jsonb) $f$;
select pg_temp.be('aaaaaaaa-1110-0000-0000-000000000001'); set local role authenticated;
select pg_temp.g('[{"s":"aaaaaaaa-1110-0000-0000-000000000003","ch":["b1","c2"]},{"s":"aaaaaaaa-1110-0000-0000-000000000004","ch":["p1"]}]');
do $$ begin
  if (select count(*) from public.homework_focus) <> 4 then raise exception 'FAIL v111: teacher does not see all rows'; end if;
  if (select question_ids from public.homework where title='T') <> array['10','gaps','b1','c2','p1'] then raise exception 'FAIL v111: question ids'; end if;
end $$;
select pg_temp.must_fail($q$select pg_temp.g('[{"s":"aaaaaaaa-1110-0000-0000-000000000005","ch":["p1"]}]')$q$,'a student of another class');
do $$ begin if (select count(*) from public.homework) <> 2 then raise exception 'FAIL v111: half-made homework left behind'; end if; end $$;
select pg_temp.be('aaaaaaaa-1110-0000-0000-000000000003');
do $$ begin
  if (select count(*) from public.homework_focus) <> 1 then raise exception 'FAIL v111: a student sees more than their own open homework'; end if;
  if (select chapters from public.homework_focus) <> array['b1','c2'] then raise exception 'FAIL v111: wrong topics'; end if;
end $$;
select pg_temp.must_fail($q$select pg_temp.g('[{"s":"aaaaaaaa-1110-0000-0000-000000000003","ch":["p1"]}]')$q$,'a student setting gaps');
select pg_temp.be('aaaaaaaa-1110-0000-0000-000000000002');
do $$ begin if exists (select 1 from public.homework_focus) then raise exception 'FAIL v111: another teacher sees them'; end if; end $$;
select pg_temp.must_fail($q$select pg_temp.g('[{"s":"aaaaaaaa-1110-0000-0000-000000000003","ch":["p1"]}]')$q$,'another teacher setting gaps');
reset role; rollback;
select 'v111 gaps ok';

-- v120: the private calendar link shows one teacher's own calendar, and nothing after it is switched off
reset role;
select set_config('request.jwt.claim.sub','',false), set_config('request.jwt.claim.role','',false);
begin;
insert into auth.users(id,email) select ('aaaaaaaa-1200-0000-0000-00000000000'||n)::uuid,'c'||n||'@v120.test' from generate_series(1,3) n;
update public.profiles set role='teacher' where id in ('aaaaaaaa-1200-0000-0000-000000000001','aaaaaaaa-1200-0000-0000-000000000002');
insert into public.classes(id,name,teacher_id,join_code) values ('aaaaaaaa-1200-0000-0000-00000000000a','Class A','aaaaaaaa-1200-0000-0000-000000000001','V120AA'),('aaaaaaaa-1200-0000-0000-00000000000b','Class B','aaaaaaaa-1200-0000-0000-000000000002','V120BB');
insert into public.homework(class_id,title,chapter,question_ids,due_at,created_by) values ('aaaaaaaa-1200-0000-0000-00000000000a','Enzymes','b4','{x}',now()+interval '3 days','aaaaaaaa-1200-0000-0000-000000000001'),('aaaaaaaa-1200-0000-0000-00000000000b','Secret','b4','{x}',now()+interval '3 days','aaaaaaaa-1200-0000-0000-000000000002');
insert into public.calendar_events(scope,owner_id,title,starts_on,start_time,remind_min,notes) values ('personal','aaaaaaaa-1200-0000-0000-000000000001','Parents, meeting; one','2027-07-08','16:00',30,E'a\nb'),('personal','aaaaaaaa-1200-0000-0000-000000000002','Private B','2027-07-08','16:00',null,null);
insert into public.calendar_events(scope,owner_id,title,starts_on,start_time,repeat_weekly,repeat_until) values ('personal','aaaaaaaa-1200-0000-0000-000000000001','Duty',current_date,'12:30',true,current_date+21);
create or replace function pg_temp.must_fail(q text, what text) returns void language plpgsql as $f$ begin begin execute q; exception when others then return; end; raise exception 'FAIL v120: allowed: %', what; end $f$;
create or replace function pg_temp.be(u text) returns void language sql as $f$ select set_config('request.jwt.claim.sub',u,true), set_config('request.jwt.claim.role','authenticated',true); select null::void; $f$;
select pg_temp.be('aaaaaaaa-1200-0000-0000-000000000001'); set local role authenticated;
do $$ declare k text := public.calendar_link('on','Europe/Lisbon'); begin
  if public.calendar_link('get') <> k or public.calendar_link('on','Europe/Madrid') <> k then raise exception 'FAIL v120: the link changed by itself'; end if;
  perform public.calendar_link('on','Europe/Lisbon'); perform set_config('ion.k',k,true); end $$;
select pg_temp.must_fail('select * from public.calendar_links','reading the table of links');
select pg_temp.be('aaaaaaaa-1200-0000-0000-000000000003'); select pg_temp.must_fail($q$select public.calendar_link('on')$q$,'a student making a link');
reset role; set local role anon;
do $$ declare f text := convert_from(public.cal_feed(current_setting('ion.k'))::bytea,'UTF8'); begin
  if f not like '%DTSTART:20270708T150000Z%' or f not like '%TRIGGER:-PT30M%' then raise exception 'FAIL v120: time or alarm: %', f; end if;
  if position('SUMMARY:Parents\, meeting\; one' in f)=0 or position('DESCRIPTION:a\nb' in f)=0 then raise exception 'FAIL v120: text not escaped: %', f; end if;
  if f like '%Secret%' or f like '%Private B%' then raise exception 'FAIL v120: shows another teacher''s calendar'; end if;
  if f not like '%Class A: Enzymes (due)%' then raise exception 'FAIL v120: homework missing'; end if;
  if (select count(*) from regexp_matches(f,'SUMMARY:Duty','g')) <> 4 then raise exception 'FAIL v120: weekly events'; end if;
  if convert_from(public.cal_feed('x')::bytea,'UTF8') <> 'Not found' or convert_from(public.cal_feed('')::bytea,'UTF8') <> 'Not found' then raise exception 'FAIL v120: wrong code accepted'; end if;
end $$;
reset role; select pg_temp.be('aaaaaaaa-1200-0000-0000-000000000001'); set local role authenticated; select public.calendar_link('off');
do $$ begin if convert_from(public.cal_feed(current_setting('ion.k'))::bytea,'UTF8') <> 'Not found' then raise exception 'FAIL v120: works after it was switched off'; end if; end $$;
reset role; rollback;
select 'v120 calendar link ok';
\echo DB TESTS PASSED

-- v136: a parent code cannot be guessed
reset role; select set_config('request.jwt.claim.role','postgres',false);
begin;
insert into auth.users(id,email) select ('bbbbbbbb-1360-0000-0000-00000000000'||n)::uuid,'p'||n||'@v136.test' from generate_series(1,3) n;
insert into public.profiles(id,full_name,role) values ('bbbbbbbb-1360-0000-0000-000000000001','Sam Student','student'),('bbbbbbbb-1360-0000-0000-000000000002','Pia Parent','parent'),('bbbbbbbb-1360-0000-0000-000000000003','Paul Parent','parent') on conflict (id) do update set role=excluded.role, full_name=excluded.full_name;
set local role authenticated;
do $$ declare c text; r jsonb; i int; ok boolean := false; begin
  perform set_config('request.jwt.claim.sub','bbbbbbbb-1360-0000-0000-000000000001',true);
  c := public.my_parent_code();
  if length(c) <> 10 or c ~ '[01OIL]' then raise exception 'FAIL v136: code %', c; end if;
  if public.my_parent_code() <> c then raise exception 'FAIL v136: the code changed by itself'; end if;
  perform set_config('request.jwt.claim.sub','bbbbbbbb-1360-0000-0000-000000000002',true);
  for i in 1..10 loop r := public.link_child2('WRONG'||i); if r->>'error' not like 'That code%' then raise exception 'FAIL v136: try % gave %', i, r; end if; end loop;
  r := public.link_child2(c); if r->>'error' not like 'Too many%' then raise exception 'FAIL v136: no limit: %', r; end if;
  perform set_config('request.jwt.claim.sub','bbbbbbbb-1360-0000-0000-000000000003',true);
  r := public.link_child2(lower(substr(c,1,5)||' '||substr(c,6))); if r->>'name' <> 'Sam' then raise exception 'FAIL v136: right code refused: %', r; end if;
  begin perform public.link_child(c); ok := true; exception when others then null; end; if ok then raise exception 'FAIL v136: the old way still works'; end if;
  begin perform count(*) from public.link_tries; ok := true; exception when insufficient_privilege then null; end; if ok then raise exception 'FAIL v136: tries can be read'; end if;
end $$;
rollback;

-- v137: the fast rule (visible_students) allows exactly the same students as the old rule, for random users
reset role; select set_config('request.jwt.claim.role','postgres',false);
begin;
set local session_replication_role = replica;
create function pg_temp.u(n int) returns uuid language sql immutable as $f$ select ('cccccccc-1370-4000-8000-'||lpad(n::text,12,'0'))::uuid $f$;
select setseed(.37);
insert into auth.users(id,email) select pg_temp.u(n),'r'||n||'@v137.test' from generate_series(1,140) n;
insert into public.schools(id,name,domains,status,admin_id) select pg_temp.u(1000+n),'S'||n,'{v137.test}',case when n=4 then 'pending' else 'approved' end,pg_temp.u(n) from generate_series(1,4) n;
insert into public.profiles(id,full_name,role,school_id) select pg_temp.u(n),'P'||n,case when n<=3 then 'school' when n<=40 then 'teacher' when n<=120 then 'student' else 'parent' end,case when n<=40 and random()<.8 then pg_temp.u(1001+(random()*3)::int) end from generate_series(1,140) n on conflict (id) do update set role=excluded.role,school_id=excluded.school_id,class_id=null;
insert into public.classes(id,name,join_code,teacher_id) select pg_temp.u(2000+n),'C'||n,'V137'||n,pg_temp.u(4+(random()*36)::int) from generate_series(1,25) n;
update public.profiles set class_id=pg_temp.u(2001+(random()*24)::int) where id>=pg_temp.u(41) and id<=pg_temp.u(120) and random()<.9;
insert into public.class_teachers(class_id,teacher_id) select pg_temp.u(2001+(random()*24)::int),pg_temp.u(4+(random()*36)::int) from generate_series(1,20) on conflict do nothing;
insert into public.departments(id,name,head_id,join_code) select pg_temp.u(3000+n),'D'||n,pg_temp.u(4+(random()*30)::int),'V137D'||n from generate_series(1,6) n;
insert into public.department_members(department_id,teacher_id) select pg_temp.u(3001+(random()*5)::int),pg_temp.u(4+(random()*36)::int) from generate_series(1,25) on conflict do nothing;
insert into public.parent_links(parent_id,student_id) select pg_temp.u(121+(random()*19)::int),pg_temp.u(41+(random()*79)::int) from generate_series(1,40) on conflict do nothing;
set local session_replication_role = origin;
do $$ declare w record; a int; b int; seen int := 0; begin
  for w in select id from public.profiles where id::text like 'cccccccc-1370-%' loop
    perform set_config('request.jwt.claim.sub',w.id::text,true);
    select count(*) into a from public.profiles p where (public.teaches_student(p.id) or public.oversees_student(p.id) or public.is_parent_of(p.id)) is distinct from (p.id in (select public.visible_students()));
    if a <> 0 then raise exception 'FAIL v137: % students differ for user %', a, w.id; end if;
    select count(distinct x) into b from public.visible_students() x; seen := seen + b;
  end loop;
  if seen < 200 then raise exception 'FAIL v137: the test world is too empty (%)', seen; end if;
  raise notice 'v137: same students for 140 users, % pairs', seen;
end $$;
rollback;
