-- Ionaura migration v16: nightly in-database backups (no passwords needed).
-- Every night at 02:17 (UTC) a full copy of every Ionaura table, plus the account list, is saved
-- into the private "backup" schema. The last 14 nights are kept. The website and API cannot see this schema.
create extension if not exists pg_cron;
create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;

create table if not exists backup.snapshots (
  id bigint generated always as identity primary key,
  taken_at timestamptz not null default now(),
  tbl text not null,
  row_count int not null,
  data jsonb not null
);
create index if not exists snapshots_taken on backup.snapshots (taken_at, tbl);
revoke all on backup.snapshots from public, anon, authenticated;

create or replace function backup.take() returns text
language plpgsql security definer set search_path = public, backup as $$
declare t record; n int; d jsonb; total int := 0; ts timestamptz := now();
begin
  for t in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
           where s.nspname = 'public' and c.relkind = 'r' order by 1 loop
    execute format('select count(*)::int, coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x', t.relname) into n, d;
    insert into backup.snapshots(taken_at, tbl, row_count, data) values (ts, t.relname, n, d);
    total := total + 1;
  end loop;
  select count(*)::int, coalesce(jsonb_agg(jsonb_build_object('id', id, 'email', email, 'created_at', created_at,
           'email_confirmed_at', email_confirmed_at, 'raw_user_meta_data', raw_user_meta_data)), '[]'::jsonb)
    into n, d from auth.users;
  insert into backup.snapshots(taken_at, tbl, row_count, data) values (ts, 'auth.users', n, d);
  delete from backup.snapshots where taken_at < now() - interval '14 days';
  return total + 1 || ' tables saved at ' || ts;
end $$;
revoke all on function backup.take() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'ionaura-nightly-backup';
select cron.schedule('ionaura-nightly-backup', '17 2 * * *', 'select backup.take()');
