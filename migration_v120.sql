-- Ionaura migration v120 (27 Dec 2026): reminders on calendar events, and a private link that shows a teacher's Ionaura calendar in their phone calendar.
-- The link holds a long random code. It is read-only, works for one teacher, never contains student names from class lists, and can be switched off or replaced. Safe to run more than once.
alter table public.calendar_events add column if not exists remind_min int check (remind_min between 0 and 10080);

create table if not exists public.calendar_links (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (length(code) >= 40),
  tz text not null default 'Europe/Lisbon',
  created_at timestamptz not null default now()
);
alter table public.calendar_links enable row level security;
revoke all on public.calendar_links from public, anon, authenticated;  -- only through the functions below

create or replace function public.calendar_link(p_action text, p_tz text default null) returns text language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare k text; z text;
begin
  if auth.uid() is null or (select role from public.profiles where id = auth.uid()) is distinct from 'teacher' then raise exception 'Not allowed'; end if;
  if p_action = 'off' then delete from public.calendar_links where user_id = auth.uid(); return null; end if;
  if p_action = 'get' then return (select code from public.calendar_links where user_id = auth.uid()); end if;
  if p_action not in ('on', 'new') then raise exception 'Not allowed'; end if;
  z := case when exists (select 1 from pg_timezone_names where name = p_tz) then p_tz else 'Europe/Lisbon' end;
  k := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.calendar_links(user_id, code, tz) values (auth.uid(), k, z)
    on conflict (user_id) do update set tz = excluded.tz, code = case when p_action = 'new' then excluded.code else calendar_links.code end
    returning code into k;
  return k;
end; $f$;

create or replace function public.ics_text(s text) returns text language sql immutable set search_path to 'public' as $f$
  select regexp_replace(replace(replace(replace(replace(coalesce(s, ''), '\', '\\'), ';', '\;'), ',', '\,'), chr(13), ''), chr(10), '\\n', 'g');
$f$;

do $$ begin if not exists (select 1 from pg_type where typname = '*/*') then create domain public."*/*" as bytea; end if; end $$;

create or replace function public.cal_feed(k text) returns public."*/*" language plpgsql stable security definer set search_path to 'public' as $f$
declare u uuid; z text; o text; r record; nl text := chr(13) || chr(10); stamp text := to_char(now() at time zone 'UTC', 'YYYYMMDD"T"HH24MISS"Z"');
begin
  select user_id, tz into u, z from public.calendar_links where code = k and length(k) >= 40;
  if u is null or not exists (select 1 from public.profiles where id = u and role = 'teacher') then
    perform set_config('response.status', '404', true); return convert_to('Not found', 'UTF8');
  end if;
  perform set_config('response.headers', '[{"Content-Type":"text/calendar; charset=utf-8"},{"Cache-Control":"private, max-age=900"},{"X-Robots-Tag":"noindex"}]', true);
  o := 'BEGIN:VCALENDAR' || nl || 'VERSION:2.0' || nl || 'PRODID:-//Ionaura//Calendar//EN' || nl || 'CALSCALE:GREGORIAN' || nl || 'METHOD:PUBLISH' || nl || 'X-WR-CALNAME:Ionaura' || nl || 'X-WR-TIMEZONE:' || z || nl || 'REFRESH-INTERVAL;VALUE=DURATION:PT1H' || nl || 'X-PUBLISHED-TTL:PT1H' || nl;
  for r in
    with mine as (select c.id, c.name from public.classes c where not coalesce(c.archived, false) and (c.teacher_id = u or exists (select 1 from public.class_teachers t where t.class_id = c.id and t.teacher_id = u))),
    ev as (select e.*, d::date as on_day from public.calendar_events e
      cross join lateral generate_series(e.starts_on::timestamp, case when e.repeat_weekly then least(coalesce(e.repeat_until, current_date + 210), current_date + 210)::timestamp else e.starts_on::timestamp end, interval '7 days') d
      where not e.done and ((e.scope = 'personal' and e.owner_id = u) or (e.scope = 'class' and e.class_id in (select id from mine)) or (e.scope = 'school' and e.school_id = (select school_id from public.profiles where id = u))))
    select * from (
      select 'e' || id || to_char(on_day, 'YYYYMMDD') as uid, title, notes, on_day, coalesce(ends_on, starts_on) - starts_on as extra,
        case when start_time is not null then (on_day + start_time) at time zone z end as a,
        case when start_time is not null then case when end_time > start_time then (on_day + end_time) at time zone z else ((on_day + start_time) at time zone z) + interval '1 hour' end end as b, remind_min as rem from ev
      union all select 'h' || h.id, m.name || ': ' || h.title || ' (due)', null, (h.due_at at time zone z)::date, 0, h.due_at - interval '15 minutes', h.due_at, null from public.homework h join mine m on m.id = h.class_id where h.due_at is not null
      union all select 'a' || s.id, m.name || ': ' || s.title, null, s.held_on, 0, null, null, null from public.assessments s join mine m on m.id = s.class_id where s.held_on is not null) q
    where on_day > current_date - 31 order by on_day limit 1500
  loop
    o := o || 'BEGIN:VEVENT' || nl || 'UID:' || r.uid || '@ionaura.app' || nl || 'DTSTAMP:' || stamp || nl
      || case when r.a is not null then 'DTSTART:' || to_char(r.a at time zone 'UTC', 'YYYYMMDD"T"HH24MISS"Z"') || nl || 'DTEND:' || to_char(r.b at time zone 'UTC', 'YYYYMMDD"T"HH24MISS"Z"')
              else 'DTSTART;VALUE=DATE:' || to_char(r.on_day, 'YYYYMMDD') || nl || 'DTEND;VALUE=DATE:' || to_char(r.on_day + r.extra + 1, 'YYYYMMDD') end || nl
      || 'SUMMARY:' || public.ics_text(r.title) || nl || case when r.notes is not null then 'DESCRIPTION:' || public.ics_text(r.notes) || nl else '' end
      || case when r.rem is not null then 'BEGIN:VALARM' || nl || 'ACTION:DISPLAY' || nl || 'DESCRIPTION:' || public.ics_text(r.title) || nl || 'TRIGGER:-PT' || case when r.a is null then 360 else r.rem end || 'M' || nl || 'END:VALARM' || nl else '' end
      || 'END:VEVENT' || nl;
  end loop;
  return convert_to(o || 'END:VCALENDAR' || nl, 'UTF8');
end; $f$;
revoke all on function public.calendar_link(text, text), public.cal_feed(text), public.ics_text(text) from public, anon, authenticated;
grant execute on function public.calendar_link(text, text) to authenticated;
grant execute on function public.cal_feed(text) to anon, authenticated;
notify pgrst, 'reload schema';
