-- Ionaura migration v20: email notifications through Brevo (weekly parent summary + "you have a new message").
-- Emails are only sent once a Brevo API key is stored in the Supabase Vault under the name 'brevo_api_key'.
-- Message emails never include the message text, only who it is from, so nothing private leaves Ionaura by email.
create extension if not exists pg_net with schema extensions;

alter table public.profiles add column if not exists email_prefs jsonb not null default '{"digest": true, "messages": true}';

create table if not exists public.notify_log (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  kind text not null,
  ref text,
  sent_at timestamptz not null default now()
);
create index if not exists notify_recent on public.notify_log (user_id, kind, ref, sent_at desc);
alter table public.notify_log enable row level security;
revoke all on public.notify_log from public, anon, authenticated;

create or replace function public.set_email_prefs(digest boolean, messages boolean) returns void
language sql security definer set search_path = public as $$
  update public.profiles set email_prefs = jsonb_build_object('digest', digest, 'messages', messages) where id = auth.uid();
$$;
revoke all on function public.set_email_prefs(boolean,boolean) from public, anon;
grant execute on function public.set_email_prefs(boolean,boolean) to authenticated;

-- low-level sender (no-op when no key is stored)
create or replace function public.send_mail(to_email text, to_name text, subject text, html text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare k text; snd text;
begin
  begin select decrypted_secret into k from vault.decrypted_secrets where name = 'brevo_api_key' limit 1; exception when others then k := null; end;
  begin select decrypted_secret into snd from vault.decrypted_secrets where name = 'brevo_sender' limit 1; exception when others then snd := null; end;
  if k is null or to_email is null then return false; end if;
  perform net.http_post(
    url := 'https://api.brevo.com/v3/smtp/email',
    headers := jsonb_build_object('api-key', k, 'content-type', 'application/json', 'accept', 'application/json'),
    body := jsonb_build_object('sender', jsonb_build_object('name', 'Ionaura', 'email', coalesce(snd, 'no-reply@ionaura.app')),
      'to', jsonb_build_array(jsonb_build_object('email', to_email, 'name', coalesce(to_name, ''))),
      'subject', subject, 'htmlContent', html));
  return true;
end $$;
revoke all on function public.send_mail(text,text,text,text) from public, anon, authenticated;

create or replace function public.h(x text) returns text language sql immutable as $$ select replace(replace(replace(coalesce(x,''),'&','&amp;'),'<','&lt;'),'>','&gt;') $$;

create or replace function public.mail_wrap(body text) returns text language sql immutable as $$
  select '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0b2e33"><h2 style="margin:0 0 8px">Ion<span style="color:#c79a00">aura</span></h2>'
    || body || '<p style="font-size:12px;color:#888;margin-top:24px">Ionaura · ionaura.app · <a href="https://ionaura.app/#account">email settings</a></p></div>';
$$;

-- new message alert (at most one per conversation per person every 30 minutes)
create or replace function public.notify_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare r record; frm text; l text; subj text; txt text; btn text;
begin
  select public.h(full_name) into frm from public.profiles where id = new.sender_id;
  for r in
    select u.id, u.email, p.full_name, coalesce(u.raw_user_meta_data->>'lang', 'en') as lang
    from public.thread_members m join auth.users u on u.id = m.user_id join public.profiles p on p.id = m.user_id
    where m.thread_id = new.thread_id and m.user_id <> new.sender_id and coalesce((p.email_prefs->>'messages')::boolean, true)
    union
    select u.id, u.email, p.full_name, coalesce(u.raw_user_meta_data->>'lang', 'en')
    from public.threads t join public.profiles p on p.class_id = t.class_id and p.role = 'student' join auth.users u on u.id = p.id
    where t.id = new.thread_id and t.kind = 'class' and p.id <> new.sender_id and coalesce((p.email_prefs->>'messages')::boolean, true)
  loop
    if exists (select 1 from public.notify_log where user_id = r.id and kind = 'message' and ref = new.thread_id::text and sent_at > now() - interval '30 minutes') then continue; end if;
    l := r.lang;
    subj := case l when 'pt' then 'Nova mensagem no Ionaura de ' || coalesce(frm, 'um professor') when 'es' then 'Nuevo mensaje en Ionaura de ' || coalesce(frm, 'un profesor') else 'New message on Ionaura from ' || coalesce(frm, 'a teacher') end;
    txt := case l when 'pt' then 'Tem uma nova mensagem de <b>' || coalesce(frm, '') || '</b>. Por privacidade, a mensagem só pode ser lida no Ionaura.' when 'es' then 'Tienes un mensaje nuevo de <b>' || coalesce(frm, '') || '</b>. Por privacidad, el mensaje solo se puede leer en Ionaura.' else 'You have a new message from <b>' || coalesce(frm, '') || '</b>. For privacy, the message can only be read on Ionaura.' end;
    btn := case l when 'pt' then 'Abrir mensagens' when 'es' then 'Abrir mensajes' else 'Open messages' end;
    if public.send_mail(r.email, r.full_name, subj, public.mail_wrap('<p style="font-size:16px">' || txt || '</p><p style="margin:22px 0"><a href="https://ionaura.app/#messages" style="background:#0b2e33;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">' || btn || '</a></p>')) then
      insert into public.notify_log(user_id, kind, ref) values (r.id, 'message', new.thread_id::text);
    end if;
  end loop;
  return new;
exception when others then return new;  -- never block a message because of email
end $$;
drop trigger if exists messages_notify on public.messages;
create trigger messages_notify after insert on public.messages for each row execute function public.notify_message();

-- weekly summary for parents (Sunday afternoon)
create or replace function public.parent_digest() returns int
language plpgsql security definer set search_path = public as $$
declare par record; kid record; body text; l text; n int := 0; wk int; late int; due int; res int; subj text;
begin
  for par in
    select distinct u.id, u.email, p.full_name, coalesce(u.raw_user_meta_data->>'lang', 'en') as lang
    from public.parent_links pl join auth.users u on u.id = pl.parent_id join public.profiles p on p.id = pl.parent_id
    where coalesce((p.email_prefs->>'digest')::boolean, true)
  loop
    if exists (select 1 from public.notify_log where user_id = par.id and kind = 'digest' and sent_at > now() - interval '6 days') then continue; end if;
    l := par.lang; body := '';
    for kid in select s.id, s.full_name, s.class_id from public.parent_links pl join public.profiles s on s.id = pl.student_id where pl.parent_id = par.id loop
      select count(*) into wk from public.attempts where user_id = kid.id and first_try and created_at > now() - interval '7 days';
      select count(*) into late from public.homework h where h.class_id = kid.class_id and h.chapter <> '__challenge' and h.due_at < now() and h.due_at > now() - interval '21 days'
        and not exists (select 1 from public.submissions s where s.homework_id = h.id and s.user_id = kid.id);
      select count(*) into due from public.homework h where h.class_id = kid.class_id and h.chapter <> '__challenge' and h.due_at between now() and now() + interval '7 days'
        and not exists (select 1 from public.submissions s where s.homework_id = h.id and s.user_id = kid.id);
      select count(*) into res from public.assessment_results r join public.assessments a on a.id = r.assessment_id where r.student_id = kid.id and a.released and a.created_at > now() - interval '7 days';
      body := body || '<h3 style="margin:18px 0 6px">' || public.h(split_part(trim(kid.full_name), ' ', 1)) || '</h3><ul style="font-size:15px;line-height:1.6">'
        || case l when 'pt' then '<li>Perguntas respondidas esta semana: <b>' || wk || '</b></li><li>Trabalhos para os próximos 7 dias: <b>' || due || '</b></li><li>Trabalhos atrasados: <b>' || late || '</b></li>' || case when res > 0 then '<li>Novos resultados de testes: <b>' || res || '</b></li>' else '' end
                  when 'es' then '<li>Preguntas respondidas esta semana: <b>' || wk || '</b></li><li>Deberes para los próximos 7 días: <b>' || due || '</b></li><li>Deberes atrasados: <b>' || late || '</b></li>' || case when res > 0 then '<li>Nuevas notas de exámenes: <b>' || res || '</b></li>' else '' end
                  else '<li>Questions answered this week: <b>' || wk || '</b></li><li>Homework due in the next 7 days: <b>' || due || '</b></li><li>Late homework: <b>' || late || '</b></li>' || case when res > 0 then '<li>New test results: <b>' || res || '</b></li>' else '' end end
        || '</ul>';
    end loop;
    if body = '' then continue; end if;
    subj := case l when 'pt' then 'Ionaura: a semana do seu educando' when 'es' then 'Ionaura: la semana de tu hijo/a' else 'Ionaura: your child''s week' end;
    if public.send_mail(par.email, par.full_name, subj, public.mail_wrap(body || '<p style="margin:22px 0"><a href="https://ionaura.app/" style="background:#0b2e33;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">'
       || case l when 'pt' then 'Ver mais no Ionaura' when 'es' then 'Ver más en Ionaura' else 'See more on Ionaura' end || '</a></p>')) then
      insert into public.notify_log(user_id, kind) values (par.id, 'digest'); n := n + 1;
    end if;
  end loop;
  return n;
end $$;
revoke all on function public.parent_digest() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'ionaura-parent-digest';
select cron.schedule('ionaura-parent-digest', '0 17 * * 0', 'select public.parent_digest()');
notify pgrst, 'reload schema';
