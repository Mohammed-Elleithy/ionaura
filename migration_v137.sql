-- v137: class pages stay fast when a school has thousands of answers (1 Jan 2027)
-- Before: for EVERY answer the database asked "may this user see it?" up to three times (1.5 s for 1000 answers in a class of 30; an error for a head).
-- Now: it works out once which students the user may see, then compares. The same people can see the same rows (tested with random users in tests/db/test.sql).
create or replace function public.visible_students() returns setof uuid language sql stable security definer set search_path to 'public' as $f$
  with me as (select auth.uid() as id),
  mine as (select c.id from public.classes c, me where c.teacher_id = me.id union select ct.class_id from public.class_teachers ct, me where ct.teacher_id = me.id),
  staff as (select m.teacher_id as id from public.departments d join public.department_members m on m.department_id = d.id, me where d.head_id = me.id
    union select d.head_id from public.departments d, me where d.head_id = me.id
    union select t.id from public.schools s join public.profiles t on t.school_id = s.id and t.role = 'teacher' join public.profiles a on a.id = s.admin_id and a.role = 'school', me where s.admin_id = me.id and s.status = 'approved')
  select p.id from public.profiles p where p.class_id in (select id from mine)
  union select p.id from public.profiles p join public.classes c on c.id = p.class_id where c.teacher_id in (select id from staff)
  union select l.student_id from public.parent_links l, me where l.parent_id = me.id
$f$;
revoke all on function public.visible_students() from public, anon;
grant execute on function public.visible_students() to authenticated;

create index if not exists profiles_class on public.profiles(class_id);
create index if not exists classes_teacher on public.classes(teacher_id);
create index if not exists class_teachers_teacher on public.class_teachers(teacher_id);
create index if not exists parent_links_student on public.parent_links(student_id);
create index if not exists homework_class on public.homework(class_id);
create index if not exists submissions_user on public.submissions(user_id);
create index if not exists assessments_class on public.assessments(class_id);

drop policy if exists attempts_read on public.attempts;
drop policy if exists attempts_hod_read on public.attempts;
drop policy if exists attempts_parent_read on public.attempts;
create policy attempts_read on public.attempts for select to authenticated using (user_id = (select auth.uid()) or user_id in (select public.visible_students()));
drop policy if exists submissions_read on public.submissions;
drop policy if exists submissions_hod_read on public.submissions;
drop policy if exists submissions_parent_read on public.submissions;
create policy submissions_read on public.submissions for select to authenticated using (user_id = (select auth.uid()) or user_id in (select public.visible_students()));
