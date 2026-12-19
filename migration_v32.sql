-- Ionaura migration v32: feedback and testimonials (only quoted with the person's permission, chosen by the owner).
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  role text,
  rating int check (rating between 1 and 5),
  body text not null check (char_length(body) between 3 and 1500),
  quote_ok boolean not null default false,
  show_as text check (show_as is null or char_length(show_as) <= 80),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
drop policy if exists fb_insert on public.feedback;
create policy fb_insert on public.feedback for insert to authenticated with check (user_id = auth.uid());
drop policy if exists fb_read on public.feedback;
create policy fb_read on public.feedback for select to authenticated using (user_id = auth.uid() or public.is_owner());
drop policy if exists fb_update on public.feedback;
create policy fb_update on public.feedback for update to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists fb_delete on public.feedback;
create policy fb_delete on public.feedback for delete to authenticated using (user_id = auth.uid() or public.is_owner());
grant select, insert, update, delete on public.feedback to authenticated;

-- role is filled in by the database, not by the person
create or replace function public.feedback_role() returns trigger language plpgsql security definer set search_path = public as $$
begin new.role := (select role from public.profiles where id = new.user_id); if new.role = 'student' then new.show_as := null; end if; if not new.quote_ok then new.published := false; end if; return new; end $$;
drop trigger if exists feedback_role on public.feedback;
create trigger feedback_role before insert or update on public.feedback for each row execute function public.feedback_role();

-- published quotes for the public homepage: students are always anonymous
create or replace function public.public_testimonials() returns table(body text, who text, role text, rating int)
language sql stable security definer set search_path = public as $$
  select f.body, case when f.role = 'student' or f.show_as is null then null else f.show_as end, f.role, f.rating
  from public.feedback f where f.published and f.quote_ok order by f.created_at desc limit 12;
$$;
grant execute on function public.public_testimonials() to anon, authenticated;
notify pgrst, 'reload schema';
