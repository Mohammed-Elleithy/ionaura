-- Ionaura migration v100 (23 Dec 2026): file access. Safe to run more than once.
-- 1) Class files. The old rules said "foldername(name)" inside a query on public.classes, so Postgres read it as the CLASS name,
--    not the file name. Teachers' uploads were refused, and a teacher who renamed a class could reach other classes' files.
--    The file's own name is now written out in full: storage.objects.name.
drop policy if exists mat_files_read on storage.objects;
create policy mat_files_read on storage.objects for select to authenticated using (
  bucket_id = 'materials' and (
    exists (select 1 from public.classes c where c.id::text = (storage.foldername(objects.name))[1] and public.teaches(c.id))
    or (storage.foldername(objects.name))[1] = public.my_class()::text));
drop policy if exists mat_files_ins on storage.objects;
create policy mat_files_ins on storage.objects for insert to authenticated with check (
  bucket_id = 'materials' and exists (select 1 from public.classes c where c.id::text = (storage.foldername(objects.name))[1] and public.teaches(c.id)));
drop policy if exists mat_files_del on storage.objects;
create policy mat_files_del on storage.objects for delete to authenticated using (
  bucket_id = 'materials' and exists (select 1 from public.classes c where c.id::text = (storage.foldername(objects.name))[1] and public.teaches(c.id)));

-- 2) Question pictures are shown to every school, so only the site owner may add, change or delete them (before: any teacher).
drop policy if exists "qimg teacher insert" on storage.objects;
drop policy if exists "qimg teacher update" on storage.objects;
drop policy if exists "qimg teacher delete" on storage.objects;
drop policy if exists "qimg owner insert" on storage.objects;
create policy "qimg owner insert" on storage.objects for insert to authenticated with check (bucket_id = 'question-images' and public.is_owner());
drop policy if exists "qimg owner update" on storage.objects;
create policy "qimg owner update" on storage.objects for update to authenticated using (bucket_id = 'question-images' and public.is_owner()) with check (bucket_id = 'question-images' and public.is_owner());
drop policy if exists "qimg owner delete" on storage.objects;
create policy "qimg owner delete" on storage.objects for delete to authenticated using (bucket_id = 'question-images' and public.is_owner());

-- 3) Helper functions that nobody needs before logging in.
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('is_teacher','my_class','teaches','teaches_student','set_teacher_mark','class_leaderboard','my_school_id','my_allowance','can_manage_student','can_manage_class') loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end $$;

-- 4) A teacher's plan is their own business: my_allowance answers only for the person asking (or the owner).
do $$ declare d text; begin
  select pg_get_functiondef('public.my_allowance(uuid)'::regprocedure) into d;
  if position('v100' in d) = 0 then
    d := replace(d, E'begin\n', E'begin\n  if auth.uid() is not null and uid is distinct from auth.uid() and not public.is_owner() then raise exception ''Not allowed''; end if; -- v100\n');
    execute d;
  end if;
end $$;
notify pgrst, 'reload schema';
