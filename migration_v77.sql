-- Ionaura migration v77: live polls in class. The teacher asks one quick question, students of the class answer on their devices, the projector shows the totals.
-- Students see totals (never names) and only after the teacher shows the results. A poll closes by itself after one hour. No effect on marks or points.
create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('abcd','tf','yn','sure','own','bank')),
  question text check (question is null or char_length(question) <= 600),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6 and length(options::text) <= 3000),
  right_opt smallint check (right_opt is null or right_opt between 0 and 5),
  ref text check (ref is null or char_length(ref) <= 60),
  prev_id uuid references public.polls(id) on delete set null,
  state text not null default 'open' check (state in ('open','closed')),
  shown boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists polls_class on public.polls (class_id, created_at desc);
create table if not exists public.poll_votes (
  poll_id uuid not null references public.polls(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  choice smallint not null check (choice between 0 and 5),
  at timestamptz not null default now(),
  primary key (poll_id, user_id)
);
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
drop policy if exists polls_read on public.polls;
create policy polls_read on public.polls for select to authenticated using (public.teaches(class_id));
drop policy if exists pv_read on public.poll_votes;
create policy pv_read on public.poll_votes for select to authenticated using (user_id = auth.uid() or exists (select 1 from public.polls p where p.id = poll_id and public.teaches(p.class_id)));
revoke all on public.polls, public.poll_votes from anon, authenticated;
grant select on public.polls, public.poll_votes to authenticated;

create or replace function public.poll_counts(pid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(coalesce(v.n, 0) order by i), '[]'::jsonb)
  from public.polls p cross join lateral generate_series(0, jsonb_array_length(p.options) - 1) i
  left join lateral (select count(*)::int n from public.poll_votes where poll_id = p.id and choice = i) v on true
  where p.id = pid;
$$;
revoke all on function public.poll_counts(uuid) from public, anon, authenticated;

create or replace function public.poll_open(p_class uuid, p_kind text, p_question text, p_options jsonb, p_right int, p_ref text, p_prev uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare i uuid;
begin
  if not coalesce(public.teaches(p_class), false) then raise exception 'Not your class'; end if;
  if p_right is not null and p_right >= jsonb_array_length(p_options) then raise exception 'Choose the right answer again'; end if;
  if p_prev is not null and not exists (select 1 from public.polls where id = p_prev and class_id = p_class) then raise exception 'Poll not found'; end if;
  if (select count(*) from public.polls where class_id = p_class and created_at > now() - interval '1 day') >= 200 then raise exception 'Too many polls today'; end if;
  update public.polls set state = 'closed' where class_id = p_class and state = 'open';
  insert into public.polls (class_id, created_by, kind, question, options, right_opt, ref, prev_id)
    values (p_class, auth.uid(), p_kind, nullif(trim(p_question), ''), p_options, p_right, p_ref, p_prev) returning id into i;
  return i;
end $$;

-- everything the projector needs in one call: totals, who has answered
create or replace function public.poll_state(pid uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p public.polls;
begin
  select * into p from public.polls where id = pid;
  if p.id is null or not coalesce(public.teaches(p.class_id), false) then raise exception 'Poll not found'; end if;
  return jsonb_build_object('poll', to_jsonb(p), 'counts', public.poll_counts(pid),
    'prev', case when p.prev_id is not null then public.poll_counts(p.prev_id) end,
    'votes', (select coalesce(jsonb_object_agg(user_id, choice), '{}'::jsonb) from public.poll_votes where poll_id = pid));
end $$;

create or replace function public.poll_set(pid uuid, p_state text, p_shown boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_state not in ('open','closed') then raise exception 'Unknown state'; end if;
  update public.polls set state = p_state, shown = coalesce(p_shown, false) where id = pid and public.teaches(class_id);
  if not found then raise exception 'Poll not found'; end if;
end $$;

create or replace function public.poll_delete(pid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.polls where id = pid and public.teaches(class_id);
  if not found then raise exception 'Poll not found'; end if;
end $$;

-- the student's view: the newest poll of the class from the last hour
create or replace function public.my_poll() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p public.polls; c uuid;
begin
  select class_id into c from public.profiles where id = auth.uid() and role = 'student';
  if c is null then return null; end if;
  select * into p from public.polls where class_id = c and created_at > now() - interval '1 hour' order by created_at desc limit 1;
  if p.id is null then return null; end if;
  return jsonb_build_object('id', p.id, 'kind', p.kind, 'question', p.question, 'options', p.options, 'ref', p.ref, 'state', p.state, 'again', p.prev_id is not null,
    'mine', (select choice from public.poll_votes where poll_id = p.id and user_id = auth.uid()),
    'shown', p.shown, 'right', case when p.shown then p.right_opt end, 'counts', case when p.shown then public.poll_counts(p.id) end);
end $$;

create or replace function public.poll_vote(pid uuid, p_choice int) returns void
language plpgsql security definer set search_path = public as $$
declare p public.polls;
begin
  select q.* into p from public.polls q join public.profiles u on u.id = auth.uid() and u.role = 'student' and u.class_id = q.class_id where q.id = pid;
  if p.id is null then raise exception 'Poll not found'; end if;
  if p.state <> 'open' or p.created_at < now() - interval '1 hour' then raise exception 'This question is closed'; end if;
  if p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(p.options) then raise exception 'Choose one of the answers'; end if;
  insert into public.poll_votes (poll_id, user_id, choice) values (pid, auth.uid(), p_choice)
    on conflict (poll_id, user_id) do update set choice = excluded.choice, at = now();
end $$;

do $$ declare f text; begin
  foreach f in array array['poll_open(uuid,text,text,jsonb,int,text,uuid)','poll_state(uuid)','poll_set(uuid,text,boolean)','poll_delete(uuid)','my_poll()','poll_vote(uuid,int)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop; end $$;
notify pgrst, 'reload schema';
