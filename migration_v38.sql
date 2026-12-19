-- Ionaura migration v38: Ionaura Challenge 2, self-paced live games run through the database.
-- Students join and answer through security-definer functions, so nothing depends on a live socket:
-- the host screen and players poll small functions every 1-2 seconds. Answers are checked on the server.
alter table public.games drop constraint if exists games_mode_check;
alter table public.games add constraint games_mode_check check (mode in ('quickfire','streak','boss','race','team','mystery','treasure','power'));
alter table public.games add column if not exists started_at timestamptz;
alter table public.games add column if not exists ends_at timestamptz;
alter table public.games add column if not exists shared jsonb not null default '{}'::jsonb;

create table if not exists public.game_pools (
  game_id uuid primary key references public.games(id) on delete cascade,
  questions jsonb not null check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) between 1 and 300)
);
alter table public.game_pools enable row level security;
drop policy if exists gpool_host on public.game_pools;
create policy gpool_host on public.game_pools for select to authenticated
  using (exists (select 1 from public.games g where g.id = game_id and g.host_id = auth.uid()));
grant select on public.game_pools to authenticated;

create table if not exists public.game_players (
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  nick text,
  av int not null default 0,
  score bigint not null default 0,
  correct int not null default 0,
  answered int not null default 0,
  streak int not null default 0,
  pending boolean not null default false,
  st jsonb not null default '{}'::jsonb,
  joined_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  primary key (game_id, user_id)
);
alter table public.game_players enable row level security;
drop policy if exists gpl_read on public.game_players;
create policy gpl_read on public.game_players for select to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.games g where g.id = game_id and g.host_id = auth.uid()));
grant select on public.game_players to authenticated;

create table if not exists public.game_answers (
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null,
  qi int not null,
  correct boolean not null,
  at timestamptz not null default now()
);
create index if not exists game_answers_g on public.game_answers(game_id);
alter table public.game_answers enable row level security;
drop policy if exists gans_host on public.game_answers;
create policy gans_host on public.game_answers for select to authenticated
  using (exists (select 1 from public.games g where g.id = game_id and g.host_id = auth.uid()));
grant select on public.game_answers to authenticated;

create table if not exists public.game_events (
  id bigserial primary key,
  game_id uuid not null references public.games(id) on delete cascade,
  at timestamptz not null default now(),
  kind text not null,
  actor uuid,
  target uuid,
  amount bigint
);
create index if not exists game_events_g on public.game_events(game_id, id);
alter table public.game_events enable row level security;
drop policy if exists gev_host on public.game_events;
create policy gev_host on public.game_events for select to authenticated
  using (exists (select 1 from public.games g where g.id = game_id and g.host_id = auth.uid()));
grant select on public.game_events to authenticated;

-- first name + initial
create or replace function public.short_name(full_name text) returns text language sql immutable as $$
  select case when position(' ' in trim(coalesce(full_name,''))) > 0
    then split_part(trim(full_name), ' ', 1) || ' ' || left(split_part(trim(full_name), ' ', array_length(regexp_split_to_array(trim(full_name), '\s+'), 1)), 1) || '.'
    else coalesce(nullif(trim(full_name), ''), 'Player') end;
$$;

-- host creates a game and its question pool in one call
create or replace function public.game_create2(p_mode text, p_class uuid, p_title text, p_settings jsonb, p_questions jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_code text; v_id uuid; k int := 0; chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher') then raise exception 'Only teachers can host games'; end if;
  if p_mode not in ('treasure','power','race','boss') then raise exception 'Unknown game mode'; end if;
  if p_class is not null and not exists (select 1 from public.classes c where c.id = p_class and (c.teacher_id = auth.uid()
     or exists (select 1 from public.class_teachers ct where ct.class_id = c.id and ct.teacher_id = auth.uid()))) then raise exception 'Not your class'; end if;
  if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) < 3 then raise exception 'A game needs at least 3 questions'; end if;
  -- close the host's other open games
  update public.games set state = 'ended', ended_at = now() where host_id = auth.uid() and state <> 'ended';
  loop
    k := k + 1;
    v_code := (select string_agg(substr(chars, 1 + floor(random() * length(chars))::int, 1), '') from generate_series(1, 6));
    begin
      insert into public.games(code, host_id, class_id, mode, title, settings, shared)
      values (v_code, auth.uid(), p_class, p_mode, left(nullif(trim(p_title), ''), 120), coalesce(p_settings, '{}'::jsonb),
              case when p_mode = 'boss' then jsonb_build_object('hp', 0, 'max', 0) else '{}'::jsonb end)
      returning id into v_id;
      exit;
    exception when unique_violation then if k > 8 then raise; end if;
    end;
  end loop;
  insert into public.game_pools(game_id, questions) values (v_id, p_questions);
  return jsonb_build_object('id', v_id, 'code', v_code, 'mode', p_mode);
end $$;

create or replace function public.game_join(gcode text, p_nick text, p_av int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; v_name text;
begin
  select * into g from public.games where code = upper(trim(gcode));
  if g.id is null or not public.can_play(gcode) then return jsonb_build_object('error', 'No open game with that code. Check the code on the screen.'); end if;
  if g.host_id = auth.uid() then return jsonb_build_object('error', 'You are the host of this game.'); end if;
  if (select count(*) from public.game_players where game_id = g.id) >= 80 then return jsonb_build_object('error', 'This game is full.'); end if;
  select public.short_name(full_name) into v_name from public.profiles where id = auth.uid();
  insert into public.game_players(game_id, user_id, name, nick, av)
  values (g.id, auth.uid(), v_name, left(nullif(trim(p_nick), ''), 40), greatest(0, least(23, coalesce(p_av, 0))))
  on conflict (game_id, user_id) do update set nick = excluded.nick, av = excluded.av, seen_at = now();
  return jsonb_build_object('ok', true, 'id', g.id, 'mode', g.mode, 'state', g.state, 'title', g.title, 'names', coalesce(g.settings->>'names', 'real'), 'name', v_name);
end $$;

-- what a player sees: game status, their own numbers, and (once live) questions without answers
create or replace function public.game_status(gcode text, with_questions boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; v_rank int; v_n int; v_q jsonb;
begin
  select * into g from public.games where code = upper(trim(gcode));
  if g.id is null then return jsonb_build_object('error', 'Game not found'); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid();
  if p.user_id is null then return jsonb_build_object('error', 'Not in this game'); end if;
  update public.game_players set seen_at = now() where game_id = g.id and user_id = auth.uid() and seen_at < now() - interval '5 seconds';
  select count(*) + 1 into v_rank from public.game_players where game_id = g.id and score > p.score;
  select count(*) into v_n from public.game_players where game_id = g.id;
  if with_questions and g.state <> 'lobby' then
    select jsonb_agg(jsonb_build_object('p', q->'p', 'o', q->'o') order by i) into v_q
    from public.game_pools gp, jsonb_array_elements(gp.questions) with ordinality as t(q, i) where gp.game_id = g.id;
  end if;
  return jsonb_build_object('id', g.id, 'mode', g.mode, 'state', case when g.state = 'live' and g.ends_at is not null and now() > g.ends_at then 'ended' else g.state end,
    'title', g.title, 'now', now(), 'ends_at', g.ends_at, 'settings', g.settings - 'chapters', 'shared', g.shared,
    'me', jsonb_build_object('score', p.score, 'correct', p.correct, 'answered', p.answered, 'streak', p.streak, 'pending', p.pending, 'st', p.st, 'rank', v_rank, 'players', v_n, 'name', p.name, 'nick', p.nick, 'av', p.av),
    'questions', v_q);
end $$;

create or replace function public.game_start(p_game uuid, p_minutes int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; v_hp int;
begin
  select * into g from public.games where id = p_game and host_id = auth.uid() for update;
  if g.id is null then raise exception 'Not your game'; end if;
  if g.mode = 'boss' then
    v_hp := greatest(500, (select count(*) from public.game_players where game_id = g.id) * greatest(1, least(30, coalesce(p_minutes, 7))) * 450);
    update public.games set shared = jsonb_build_object('hp', v_hp, 'max', v_hp) where id = g.id;
  end if;
  update public.games set state = 'live', started_at = now(), ends_at = now() + make_interval(mins => greatest(1, least(30, coalesce(p_minutes, 7)))) where id = g.id
    returning * into g;
  return jsonb_build_object('ok', true, 'now', now(), 'ends_at', g.ends_at, 'shared', g.shared);
end $$;

-- answer a question; the server checks it and applies the mode's rules
create or replace function public.game_answer(gcode text, p_qi int, p_choice int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; q jsonb; ok boolean; v_add bigint := 0; v_goal int; v_hp int; v_inc int; v_mult numeric;
begin
  select * into g from public.games where code = upper(trim(gcode)) for update;
  if g.id is null or g.state <> 'live' or now() > g.ends_at + interval '3 seconds' then return jsonb_build_object('over', true); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid() for update;
  if p.user_id is null then return jsonb_build_object('error', 'Not in this game'); end if;
  if (p.st ? 'la') and clock_timestamp() - (p.st->>'la')::timestamptz < interval '900 milliseconds' then return jsonb_build_object('wait', true); end if;
  if (p.st->>'lq')::int = p_qi then return jsonb_build_object('wait', true); end if;
  select gp.questions -> p_qi into q from public.game_pools gp where gp.game_id = g.id;
  if q is null then return jsonb_build_object('error', 'No such question'); end if;
  ok := (q->>'a')::int = p_choice;
  insert into public.game_answers(game_id, user_id, qi, correct) values (g.id, p.user_id, p_qi, ok);
  if g.mode = 'treasure' then
    p.pending := ok;
  elsif g.mode = 'power' then
    if ok then v_inc := coalesce((p.st->>'inc')::int, 10); v_mult := coalesce((p.st->>'mult')::numeric, 1);
      v_add := round(v_inc * v_mult * (1 + least(p.streak, 4) * 0.25));
      p.st := jsonb_set(jsonb_set(p.st, '{bal}', to_jsonb(coalesce((p.st->>'bal')::bigint, 0) + v_add)), '{inc}', to_jsonb(v_inc));
      p.score := p.score + v_add; end if;
  elsif g.mode = 'race' then
    v_goal := coalesce((g.settings->>'goal')::int, 15);
    if ok then p.score := least(v_goal, p.score + 1); v_add := 1;
      if p.score >= v_goal and not (g.shared ? 'winner') then
        update public.games set shared = shared || jsonb_build_object('winner', p.user_id, 'wname', coalesce(p.nick, p.name)), ends_at = least(ends_at, now() + interval '4 seconds') where id = g.id;
        insert into public.game_events(game_id, kind, actor) values (g.id, 'finish', p.user_id);
      end if; end if;
  elsif g.mode = 'boss' then
    if ok then v_add := 100 + least(p.streak, 4) * 25;
      update public.games set shared = jsonb_set(shared, '{hp}', to_jsonb(greatest(0, coalesce((shared->>'hp')::int, 0) - v_add))) where id = g.id returning (shared->>'hp')::int into v_hp;
      p.score := p.score + v_add;
      if v_hp = 0 and not (g.shared ? 'beaten') then
        update public.games set shared = shared || jsonb_build_object('beaten', now()), ends_at = least(ends_at, now() + interval '4 seconds') where id = g.id;
        insert into public.game_events(game_id, kind, actor) values (g.id, 'beaten', p.user_id);
      end if; end if;
  end if;
  p.st := p.st || jsonb_build_object('la', clock_timestamp(), 'lq', p_qi);
  update public.game_players set answered = answered + 1, correct = correct + case when ok then 1 else 0 end,
    streak = case when ok then streak + 1 else 0 end, score = p.score, pending = p.pending, st = p.st, seen_at = now()
  where game_id = g.id and user_id = p.user_id returning * into p;
  if ok and p.streak in (5, 10, 15, 20) then insert into public.game_events(game_id, kind, actor, amount) values (g.id, 'streak', p.user_id, p.streak); end if;
  return jsonb_build_object('ok', ok, 'a', (q->>'a')::int, 'ex', q->'ex', 'add', v_add, 'score', p.score, 'streak', p.streak, 'pending', p.pending, 'st', p.st, 'hp', v_hp);
end $$;

-- Treasure Lab: open one of three chests after a right answer. The server decides what is inside.
create or replace function public.game_chest(gcode text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; t public.game_players; r numeric; v_kind text; v_amt bigint := 0; base int; kind_mode boolean;
begin
  select * into g from public.games where code = upper(trim(gcode)) for update;
  if g.id is null or g.state <> 'live' or g.mode <> 'treasure' then return jsonb_build_object('error', 'Not now'); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid() for update;
  if p.user_id is null or not p.pending then return jsonb_build_object('error', 'Answer a question right first'); end if;
  kind_mode := coalesce((g.settings->>'kind')::boolean, false);
  base := 10 + least(p.correct, 30) * 4;
  r := random();
  if kind_mode then
    if r < 0.55 then v_kind := 'gain'; v_amt := base + floor(random() * base);
    elsif r < 0.80 then v_kind := 'big'; v_amt := base * 3;
    elsif r < 0.92 then v_kind := 'double'; v_amt := least(greatest(p.score, base), 2000);
    else v_kind := 'gift'; v_amt := base; end if;
  else
    if r < 0.40 then v_kind := 'gain'; v_amt := base + floor(random() * base);
    elsif r < 0.55 then v_kind := 'big'; v_amt := base * 3;
    elsif r < 0.63 then v_kind := 'double'; v_amt := least(greatest(p.score, base), 2000);
    elsif r < 0.78 then v_kind := 'steal';
    elsif r < 0.82 then v_kind := 'swap';
    elsif r < 0.92 then v_kind := 'lose'; v_amt := -floor(p.score * (0.10 + random() * 0.15));
    else v_kind := 'nothing'; end if;
  end if;
  if v_kind in ('steal', 'swap', 'gift') then
    select * into t from public.game_players where game_id = g.id and user_id <> p.user_id
      and (v_kind = 'gift' or score > 0) order by random() limit 1 for update;
    if t.user_id is null then v_kind := 'gain'; v_amt := base;
    elsif v_kind = 'steal' then v_amt := greatest(1, floor(t.score * (0.10 + random() * 0.15)));
      update public.game_players set score = score - v_amt where game_id = g.id and user_id = t.user_id;
    elsif v_kind = 'swap' then
      if t.score <= p.score then v_kind := 'gain'; v_amt := base; t.user_id := null;
      else v_amt := t.score - p.score;
        update public.game_players set score = p.score where game_id = g.id and user_id = t.user_id; end if;
    elsif v_kind = 'gift' then
      update public.game_players set score = score + v_amt where game_id = g.id and user_id = t.user_id;
    end if;
  end if;
  update public.game_players set score = greatest(0, score + v_amt), pending = false, seen_at = now()
    where game_id = g.id and user_id = p.user_id returning * into p;
  if v_kind in ('steal', 'swap', 'double', 'big', 'gift') then
    insert into public.game_events(game_id, kind, actor, target, amount) values (g.id, v_kind, p.user_id, t.user_id, abs(v_amt));
  end if;
  return jsonb_build_object('kind', v_kind, 'amount', v_amt, 'score', p.score,
    'target', (select coalesce(nick, name) from public.game_players where game_id = g.id and user_id = t.user_id));
end $$;

-- Power Plant: buy an upgrade with energy
create or replace function public.game_buy(gcode text, p_item text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; lv int; cost bigint; bal bigint; inc int; mult numeric;
begin
  select * into g from public.games where code = upper(trim(gcode));
  if g.id is null or g.state <> 'live' or g.mode <> 'power' or now() > g.ends_at then return jsonb_build_object('error', 'Not now'); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid() for update;
  if p.user_id is null then return jsonb_build_object('error', 'Not in this game'); end if;
  lv := coalesce((p.st->'lv'->>p_item)::int, 0);
  bal := coalesce((p.st->>'bal')::bigint, 0); inc := coalesce((p.st->>'inc')::int, 10); mult := coalesce((p.st->>'mult')::numeric, 1);
  cost := case p_item when 'solar' then round(40 * power(1.5, lv)) when 'wind' then round(150 * power(1.6, lv))
    when 'hydro' then round(500 * power(1.7, lv)) when 'fusion' then round(2000 * power(2.5, lv)) else null end;
  if cost is null then return jsonb_build_object('error', 'Unknown upgrade'); end if;
  if p_item = 'fusion' and lv >= 3 then return jsonb_build_object('error', 'Maximum level'); end if;
  if bal < cost then return jsonb_build_object('error', 'Not enough energy yet'); end if;
  bal := bal - cost;
  if p_item = 'solar' then inc := inc + 5; elsif p_item = 'wind' then inc := inc + 20; elsif p_item = 'hydro' then inc := inc + 75; else mult := mult * 2; end if;
  p.st := p.st || jsonb_build_object('bal', bal, 'inc', inc, 'mult', mult, 'lv', coalesce(p.st->'lv', '{}'::jsonb) || jsonb_build_object(p_item, lv + 1));
  update public.game_players set st = p.st where game_id = g.id and user_id = p.user_id;
  if p_item in ('hydro', 'fusion') then insert into public.game_events(game_id, kind, actor, amount) values (g.id, 'buy_' || p_item, p.user_id, lv + 1); end if;
  return jsonb_build_object('ok', true, 'st', p.st);
end $$;

-- host ends the game: results are written to game_results
create or replace function public.game_finish(p_game uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.games where id = p_game and host_id = auth.uid()) then raise exception 'Not your game'; end if;
  update public.games set state = 'ended', ended_at = now(), ends_at = least(coalesce(ends_at, now()), now()) where id = p_game;
  insert into public.game_results(game_id, user_id, score, correct, answered, rank, missed)
  select p.game_id, p.user_id, least(p.score, 2147483647)::int, p.correct, p.answered, rank() over (order by p.score desc),
    coalesce((select jsonb_agg(distinct a.qi) from public.game_answers a where a.game_id = p.game_id and a.user_id = p.user_id and not a.correct), '[]'::jsonb)
  from public.game_players p where p.game_id = p_game
  on conflict (game_id, user_id) do update set score = excluded.score, correct = excluded.correct, answered = excluded.answered, rank = excluded.rank, missed = excluded.missed;
  return jsonb_build_object('ok', true);
end $$;

-- host removes a player (e.g. a wrong name)
create or replace function public.game_kick(p_game uuid, p_user uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.game_players where game_id = p_game and user_id = p_user and exists (select 1 from public.games where id = p_game and host_id = auth.uid());
$$;

do $$ declare f text; begin
  foreach f in array array['game_create2(text,uuid,text,jsonb,jsonb)','game_join(text,text,int)','game_status(text,boolean)','game_start(uuid,int)',
    'game_answer(text,int,int)','game_chest(text)','game_buy(text,text)','game_finish(uuid)','game_kick(uuid,uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
notify pgrst, 'reload schema';
