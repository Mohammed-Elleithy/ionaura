-- Minimal stand-ins for the parts of Supabase that Ionaura's migrations use, so they can run on plain Postgres in tests.
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role; end if;
end $$;
create extension if not exists pgcrypto;
create schema if not exists auth; create schema if not exists extensions; create schema if not exists net; create schema if not exists vault; create schema if not exists cron; create schema if not exists storage;
grant usage on schema auth, public, storage to anon, authenticated;
create table if not exists auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default now(), email_confirmed_at timestamptz default now());
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
create or replace function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claim.role', true),'') $$;
create or replace function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('email',(select email from auth.users where id=auth.uid())) $$;
create or replace function auth.email() returns text language sql stable as $$ select email from auth.users where id=auth.uid() $$;
grant execute on all functions in schema auth to anon, authenticated;
grant select on auth.users to authenticated;
create table if not exists net.calls(id serial, url text, headers jsonb, body jsonb);
create or replace function net.http_post(url text, headers jsonb, body jsonb) returns bigint language sql as $$ insert into net.calls(url,headers,body) values(url,headers,body) returning id::bigint $$;
create table if not exists vault.secrets(id uuid primary key default gen_random_uuid(), name text, secret text);
create or replace view vault.decrypted_secrets as select id, name, secret as decrypted_secret from vault.secrets;
create table if not exists cron.job(jobid serial, jobname text, schedule text, command text);
create or replace function cron.schedule(n text, s text, c text) returns int language sql as $$ insert into cron.job(jobname,schedule,command) values(n,s,c) returning jobid $$;
create or replace function cron.unschedule(id int) returns boolean language sql as $$ delete from cron.job where jobid=id returning true $$;
create table if not exists storage.buckets(id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table if not exists storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, created_at timestamptz default now());
alter table storage.objects enable row level security;
create or replace function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
insert into auth.users(id,email) values ('ca252cf2-b7f9-44be-a4d7-e86bf4260f65','owner@test.local') on conflict do nothing;
create schema if not exists realtime;
create table if not exists realtime.messages(id bigserial primary key, topic text, extension text, payload jsonb);
alter table realtime.messages enable row level security;
create or replace function realtime.topic() returns text language sql stable as $$ select current_setting('realtime.topic', true) $$;
grant usage on schema realtime to authenticated;
grant select, insert on realtime.messages to authenticated;
grant usage on all sequences in schema realtime to authenticated;
-- columns and tables used by teacher-made student accounts (migration v40)
alter table auth.users add column if not exists instance_id uuid, add column if not exists aud text, add column if not exists role text,
  add column if not exists encrypted_password text, add column if not exists raw_app_meta_data jsonb, add column if not exists updated_at timestamptz,
  add column if not exists confirmation_token text, add column if not exists recovery_token text, add column if not exists email_change_token_new text,
  add column if not exists email_change text;
create table if not exists auth.identities(id uuid primary key default gen_random_uuid(), provider_id text not null, user_id uuid not null references auth.users(id) on delete cascade,
  identity_data jsonb not null, provider text not null, last_sign_in_at timestamptz, created_at timestamptz, updated_at timestamptz);
create table if not exists auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, created_at timestamptz default now());
create table if not exists auth.refresh_tokens(id bigserial primary key, user_id varchar(255), token text);
