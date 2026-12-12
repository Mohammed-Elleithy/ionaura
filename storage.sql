-- Ionaura: image storage for question pictures (run once in Supabase SQL Editor)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('question-images', 'question-images', true, 3145728, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "qimg read" on storage.objects;
create policy "qimg read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'question-images');
drop policy if exists "qimg teacher insert" on storage.objects;
create policy "qimg teacher insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'question-images' and public.is_teacher());
drop policy if exists "qimg teacher update" on storage.objects;
create policy "qimg teacher update" on storage.objects for update to authenticated
  using (bucket_id = 'question-images' and public.is_teacher())
  with check (bucket_id = 'question-images' and public.is_teacher());
drop policy if exists "qimg teacher delete" on storage.objects;
create policy "qimg teacher delete" on storage.objects for delete to authenticated
  using (bucket_id = 'question-images' and public.is_teacher());
