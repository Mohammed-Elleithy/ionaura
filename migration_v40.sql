-- Ionaura migration v40: students without email (teacher-made accounts with a printed login card).
-- How it stays safe:
--  * The account's email is a random hidden address (u<uuid>@students.ionaura.app). Nobody types it and no mail is ever sent to it.
--  * The student's 6-character secret code is only stored scrambled (bcrypt). student_login() checks it; 5 wrong tries lock the
--    account for 15 minutes. On success it sets a NEW random 32-character password and gives it to the browser once, so the
--    hidden account can never be guessed by going around this function.
--  * Teachers of the class (and the school admin) can reset a code, see sign-ins, sign the student out everywhere, or delete the account.
alter table public.profiles add column if not exists managed boolean not null default false;

create table if not exists public.managed_students (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9]{3,24}$'),
  code_hash text not null,
  class_id uuid references public.classes(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  failed int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);
alter table public.managed_students enable row level security;

create table if not exists public.student_logins (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  at timestamptz not null default now(),
  ok boolean not null,
  ua text
);
create index if not exists student_logins_u on public.student_logins(user_id, at desc);
alter table public.student_logins enable row level security;

-- who may manage a managed student: teachers of their class, co-teachers, or the school admin
create or replace function public.can_manage_student(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.managed_students m join public.classes c on c.id = m.class_id
    where m.user_id = p_user and (c.teacher_id = auth.uid()
      or exists (select 1 from public.class_teachers ct where ct.class_id = c.id and ct.teacher_id = auth.uid())
      or exists (select 1 from public.profiles t join public.schools s on s.id = t.school_id where t.id = c.teacher_id and s.admin_id = auth.uid())))
  or exists (select 1 from public.managed_students m where m.user_id = p_user and m.class_id is null and m.created_by = auth.uid());
$$;
create or replace function public.can_manage_class(p_class uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes c where c.id = p_class and (c.teacher_id = auth.uid()
    or exists (select 1 from public.class_teachers ct where ct.class_id = c.id and ct.teacher_id = auth.uid())));
$$;
drop policy if exists ms_read on public.managed_students;
create policy ms_read on public.managed_students for select to authenticated using (public.can_manage_student(user_id));
drop policy if exists sl_read on public.student_logins;
create policy sl_read on public.student_logins for select to authenticated using (public.can_manage_student(user_id));
grant select on public.managed_students, public.student_logins to authenticated;

create or replace function public.gen_login_code() returns text language plpgsql volatile set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; s text := ''; b bytea := gen_random_bytes(6); i int;
begin for i in 0..5 loop s := s || substr(a, 1 + (get_byte(b, i) % 31), 1); end loop; return s; end $$;

-- teacher adds students by name; returns their usernames and codes ONCE (for printing cards)
create or replace function public.add_students(p_class uuid, p_names text[])
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare n text; v_name text; v_base text; v_user text; v_uid uuid; v_email text; v_code text; out jsonb := '[]'::jsonb; k int;
begin
  if not public.can_manage_class(p_class) then raise exception 'Not your class'; end if;
  if coalesce(array_length(p_names, 1), 0) = 0 then raise exception 'Type at least one name'; end if;
  if array_length(p_names, 1) > 60 then raise exception 'Add up to 60 students at a time'; end if;
  foreach n in array p_names loop
    v_name := left(regexp_replace(trim(coalesce(n, '')), '\s+', ' ', 'g'), 80);
    continue when v_name = '';
    v_base := left(regexp_replace(translate(lower(split_part(v_name, ' ', 1)), 'áàâãäåéèêëíìîïóòôõöúùûüçñ', 'aaaaaaeeeeiiiiooooouuuucn'), '[^a-z]', '', 'g'), 10);
    if length(v_base) < 2 then v_base := 'student'; end if;
    k := 0;
    loop
      k := k + 1;
      v_user := v_base || lpad((floor(random() * 10000))::int::text, 4, '0');
      exit when not exists (select 1 from public.managed_students where username = v_user);
      if k > 30 then raise exception 'Could not make a username'; end if;
    end loop;
    v_uid := gen_random_uuid();
    v_email := 'u' || replace(v_uid::text, '-', '') || '@students.ionaura.app';
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
                            created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated', v_email,
            crypt(encode(gen_random_bytes(24), 'base64'), gen_salt('bf')), now(),
            '{"provider":"email","providers":["email"],"managed":true}'::jsonb, jsonb_build_object('full_name', v_name),
            now(), now(), '', '', '', '');
    insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (v_uid::text, v_uid, jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());
    insert into public.profiles (id, full_name) values (v_uid, v_name) on conflict (id) do nothing;
    perform set_config('triad.approving', 'yes', true);
    perform set_config('triad.joining', 'yes', true);
    update public.profiles set role = 'student', class_id = p_class, pending_class_id = null, full_name = v_name, managed = true where id = v_uid;
    v_code := public.gen_login_code();
    insert into public.managed_students (user_id, username, code_hash, class_id, created_by)
    values (v_uid, v_user, crypt(v_code, gen_salt('bf', 8)), p_class, auth.uid());
    out := out || jsonb_build_array(jsonb_build_object('user_id', v_uid, 'name', v_name, 'username', v_user, 'code', v_code));
  end loop;
  return out;
end $$;

-- the login itself (works before signing in)
create or replace function public.student_login(p_username text, p_code text, p_ua text default null)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare m public.managed_students; v_pw text; v_email text; v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  select * into m from public.managed_students where username = lower(trim(coalesce(p_username, ''))) for update;
  if m.user_id is null then perform pg_sleep(0.4); return jsonb_build_object('error', 'Check your username and code, or ask your teacher.'); end if;
  if m.locked_until is not null and m.locked_until > now() then
    return jsonb_build_object('error', 'Too many wrong tries. Ask your teacher, or try again in ' || greatest(1, ceil(extract(epoch from m.locked_until - now()) / 60))::int || ' minutes.'); end if;
  if crypt(v_code, m.code_hash) <> m.code_hash then
    insert into public.student_logins (user_id, ok, ua) values (m.user_id, false, left(p_ua, 200));
    if m.failed + 1 >= 5 then update public.managed_students set failed = 0, locked_until = now() + interval '15 minutes' where user_id = m.user_id;
    else update public.managed_students set failed = failed + 1 where user_id = m.user_id; end if;
    perform pg_sleep(0.4);
    return jsonb_build_object('error', 'Check your username and code, or ask your teacher.');
  end if;
  v_pw := encode(gen_random_bytes(24), 'base64');
  update auth.users set encrypted_password = crypt(v_pw, gen_salt('bf')), updated_at = now() where id = m.user_id returning email into v_email;
  update public.managed_students set failed = 0, locked_until = null where user_id = m.user_id;
  insert into public.student_logins (user_id, ok, ua) values (m.user_id, true, left(p_ua, 200));
  return jsonb_build_object('email', v_email, 'password', v_pw);
end $$;

create or replace function public.student_signout_all(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.can_manage_student(p_user) then raise exception 'Not allowed'; end if;
  begin delete from auth.refresh_tokens where user_id = p_user::text; exception when others then null; end;
  begin delete from auth.sessions where user_id = p_user; exception when others then null; end;
end $$;

create or replace function public.reset_student_code(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v_code text := public.gen_login_code(); v_user text;
begin
  if not public.can_manage_student(p_user) then raise exception 'Not allowed'; end if;
  update public.managed_students set code_hash = crypt(v_code, gen_salt('bf', 8)), failed = 0, locked_until = null where user_id = p_user returning username into v_user;
  perform public.student_signout_all(p_user);
  return jsonb_build_object('username', v_user, 'code', v_code, 'name', (select full_name from public.profiles where id = p_user));
end $$;

create or replace function public.managed_list(p_class uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('user_id', m.user_id, 'username', m.username, 'name', p.full_name,
    'locked', m.locked_until is not null and m.locked_until > now(), 'failed', m.failed,
    'last', (select max(at) from public.student_logins l where l.user_id = m.user_id and l.ok),
    'recent', (select coalesce(jsonb_agg(jsonb_build_object('at', l.at, 'ok', l.ok, 'ua', l.ua) order by l.at desc), '[]'::jsonb)
               from (select * from public.student_logins l where l.user_id = m.user_id order by at desc limit 5) l))
    order by p.full_name), '[]'::jsonb)
  from public.managed_students m join public.profiles p on p.id = m.user_id
  where m.class_id = p_class and public.can_manage_class(p_class);
$$;

create or replace function public.delete_managed_student(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.can_manage_student(p_user) then raise exception 'Not allowed'; end if;
  delete from auth.users where id = p_user;
  delete from public.profiles where id = p_user;
end $$;

-- never email the hidden addresses
create or replace function public.send_mail(to_email text, to_name text, subject text, html text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare k text; snd text;
begin
  if to_email is null or lower(to_email) like '%@students.ionaura.app' then return false; end if;
  begin select decrypted_secret into k from vault.decrypted_secrets where name = 'brevo_api_key' limit 1; exception when others then k := null; end;
  begin select decrypted_secret into snd from vault.decrypted_secrets where name = 'brevo_sender' limit 1; exception when others then snd := null; end;
  if k is null then return false; end if;
  perform net.http_post(
    url := 'https://api.brevo.com/v3/smtp/email',
    headers := jsonb_build_object('api-key', k, 'content-type', 'application/json', 'accept', 'application/json'),
    body := jsonb_build_object('sender', jsonb_build_object('name', 'Ionaura', 'email', coalesce(snd, 'no-reply@ionaura.app')),
      'to', jsonb_build_array(jsonb_build_object('email', to_email, 'name', coalesce(to_name, ''))),
      'subject', subject, 'htmlContent', html));
  return true;
end $$;
revoke all on function public.send_mail(text,text,text,text) from public, anon, authenticated;

do $$ declare f text; begin
  foreach f in array array['add_students(uuid,text[])','student_signout_all(uuid)','reset_student_code(uuid)','managed_list(uuid)','delete_managed_student(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on function public.student_login(text,text,text) from public;
grant execute on function public.student_login(text,text,text) to anon, authenticated;
revoke all on function public.gen_login_code() from public, anon, authenticated;
notify pgrst, 'reload schema';
