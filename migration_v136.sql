-- v136: a parent code can no longer be guessed (1 Jan 2027)
-- Before: 8 characters and no limit on wrong tries, so a program could try codes until it found a child.
-- Now: 10 wrong tries an hour for each account, new codes have 10 characters (about 10^15 possibilities), and every link is written in the log.
create table if not exists public.link_tries (id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade, at timestamptz not null default now());
alter table public.link_tries enable row level security;
revoke all on public.link_tries from anon, authenticated;
create index if not exists link_tries_user on public.link_tries(user_id, at);

-- answers with {name} or {error}: an exception would also undo the note of the wrong try
create or replace function public.link_child2(p_code text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s uuid; nm text; me uuid := auth.uid(); n int;
begin
  if me is null or (select role from public.profiles where id = me) is distinct from 'parent' then return jsonb_build_object('error', 'Only parent accounts can link a child'); end if;
  perform pg_advisory_xact_lock(hashtext('link' || me::text)); -- tries sent at the same moment are counted one by one
  select count(*) into n from public.link_tries where user_id = me and at > now() - interval '1 hour';
  if n >= 10 then return jsonb_build_object('error', 'Too many wrong codes. Please wait one hour, then check the code with your child.'); end if;
  select student_id into s from public.parent_codes where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if s is null then
    insert into public.link_tries(user_id) values (me);
    delete from public.link_tries where at < now() - interval '2 days';
    return jsonb_build_object('error', 'That code was not found. Ask your child for the code on their Ionaura "Me" page.');
  end if;
  if (select count(*) from public.parent_links where parent_id = me) >= 6 then return jsonb_build_object('error', 'You can link up to 6 children'); end if;
  if (select count(*) from public.parent_links where student_id = s) >= 4 and not public.is_parent_of(s) then return jsonb_build_object('error', 'This student already has 4 parents linked'); end if;
  insert into public.parent_links(parent_id, student_id) values (me, s) on conflict do nothing;
  select full_name into nm from public.profiles where id = s;
  return jsonb_build_object('name', split_part(trim(nm), ' ', 1));
end $f$;
revoke all on function public.link_child2(text) from public, anon;
grant execute on function public.link_child2(text) to authenticated;

-- the old way in is closed (an old page asks to be reloaded)
create or replace function public.link_child(code text) returns text language plpgsql security definer set search_path to 'public' as $f$
begin raise exception 'Please reload the page and enter the code again.'; end $f$;

-- new codes: 10 characters without 0, O, 1, I and L. Codes that exist already keep working.
create or replace function public.my_parent_code(renew boolean default false) returns text language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare c text; a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; i int;
begin
  if (select role from public.profiles where id = auth.uid()) is distinct from 'student' then raise exception 'Only students have a parent code'; end if;
  if renew then delete from public.parent_codes where student_id = auth.uid(); end if;
  select code into c from public.parent_codes where student_id = auth.uid();
  if c is null then
    loop
      b := gen_random_bytes(10); c := '';
      for i in 0..9 loop c := c || substr(a, get_byte(b, i) % 31 + 1, 1); end loop;
      exit when not exists (select 1 from public.parent_codes where code = c);
    end loop;
    insert into public.parent_codes(student_id, code) values (auth.uid(), c);
  end if;
  return c;
end $f$;
