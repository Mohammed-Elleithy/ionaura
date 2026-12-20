-- Ionaura migration v39: Challenge modes Code Breaker (hack) and Deep Sea Lab (fish), figure references in game questions,
-- and a notice for players who were robbed, hacked or sent a gift.
alter table public.games drop constraint if exists games_mode_check;
alter table public.games add constraint games_mode_check check (mode in ('quickfire','streak','boss','race','team','mystery','treasure','power','hack','fish'));
create or replace function public.game_create2(p_mode text, p_class uuid, p_title text, p_settings jsonb, p_questions jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_code text; v_id uuid; k int := 0; chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher') then raise exception 'Only teachers can host games'; end if;
  if p_mode not in ('treasure','power','race','boss','hack','fish') then raise exception 'Unknown game mode'; end if;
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
    select jsonb_agg(jsonb_build_object('p', q->'p', 'o', q->'o', 'r', q->'r') order by i) into v_q
    from public.game_pools gp, jsonb_array_elements(gp.questions) with ordinality as t(q, i) where gp.game_id = g.id;
  end if;
  return jsonb_build_object('id', g.id, 'mode', g.mode, 'state', case when g.state = 'live' and g.ends_at is not null and now() > g.ends_at then 'ended' else g.state end,
    'title', g.title, 'now', now(), 'ends_at', g.ends_at, 'settings', g.settings - 'chapters', 'shared', g.shared,
    'me', jsonb_build_object('score', p.score, 'correct', p.correct, 'answered', p.answered, 'streak', p.streak, 'pending', p.pending, 'st', p.st, 'rank', v_rank, 'players', v_n, 'name', p.name, 'nick', p.nick, 'av', p.av),
    'questions', v_q);
end $$;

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
  if g.mode in ('treasure', 'hack', 'fish') then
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
      update public.game_players set score = score - v_amt, st = st || jsonb_build_object('nt', jsonb_build_object('k', 'steal', 'by', coalesce(p.nick, p.name), 'n', v_amt, 'at', clock_timestamp())) where game_id = g.id and user_id = t.user_id;
    elsif v_kind = 'swap' then
      if t.score <= p.score then v_kind := 'gain'; v_amt := base; t.user_id := null;
      else v_amt := t.score - p.score;
        update public.game_players set score = p.score, st = st || jsonb_build_object('nt', jsonb_build_object('k', 'swap', 'by', coalesce(p.nick, p.name), 'n', v_amt, 'at', clock_timestamp())) where game_id = g.id and user_id = t.user_id; end if;
    elsif v_kind = 'gift' then
      update public.game_players set score = score + v_amt, st = st || jsonb_build_object('nt', jsonb_build_object('k', 'gift', 'by', coalesce(p.nick, p.name), 'n', v_amt, 'at', clock_timestamp())) where game_id = g.id and user_id = t.user_id;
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

-- Code Breaker: right answer -> open a data chip; some chips let you hack another player by guessing their password
create or replace function public.game_words() returns text[] language sql immutable as $$
  select array['PROTON','NEUTRON','ELECTRON','PHOTON','QUARK','ISOTOPE','ENZYME','NUCLEUS','PLASMA','CATALYST','GENOME','OSMOSIS','MITOSIS','ALKALI','NEURON','VECTOR'];
$$;
create or replace function public.game_setpw(gcode text, p_word text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games;
begin
  select * into g from public.games where code = upper(trim(gcode));
  if g.id is null or g.mode <> 'hack' then return jsonb_build_object('error', 'Not now'); end if;
  if not (upper(p_word) = any(public.game_words())) then return jsonb_build_object('error', 'Pick one of the passwords shown'); end if;
  update public.game_players set st = st || jsonb_build_object('pw', upper(p_word)) where game_id = g.id and user_id = auth.uid();
  return jsonb_build_object('ok', true);
end $$;
create or replace function public.game_chip(gcode text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; r numeric; v_kind text; v_amt bigint := 0; base int; kind_mode boolean; v_t jsonb;
begin
  select * into g from public.games where code = upper(trim(gcode)) for update;
  if g.id is null or g.state <> 'live' or g.mode <> 'hack' then return jsonb_build_object('error', 'Not now'); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid() for update;
  if p.user_id is null or not p.pending then return jsonb_build_object('error', 'Answer a question right first'); end if;
  kind_mode := coalesce((g.settings->>'kind')::boolean, false);
  base := 10 + least(p.correct, 30) * 4; r := random();
  if r < 0.42 then v_kind := 'gain'; v_amt := base + floor(random() * base);
  elsif r < 0.58 then v_kind := 'big'; v_amt := base * 3;
  elsif r < 0.66 then v_kind := 'double'; v_amt := least(greatest(p.score, base), 2000);
  elsif r < 0.70 then v_kind := 'triple'; v_amt := least(greatest(p.score * 2, base), 3000);
  elsif r < 0.96 and not kind_mode then v_kind := 'hack';
  else v_kind := 'gain'; v_amt := base; end if;
  if v_kind = 'hack' then
    select jsonb_agg(jsonb_build_object('u', x.user_id, 'n', coalesce(x.nick, x.name), 'av', x.av, 's', x.score)) into v_t
    from (select * from public.game_players where game_id = g.id and user_id <> p.user_id and score > 0 order by random() limit 3) x;
    if v_t is null then v_kind := 'gain'; v_amt := base; end if;
  end if;
  update public.game_players set score = score + v_amt, pending = false,
    st = case when v_kind = 'hack' then (st - 'ht' - 'ho') || jsonb_build_object('hk', (select jsonb_agg(e->>'u') from jsonb_array_elements(v_t) e)) else st end
  where game_id = g.id and user_id = p.user_id returning * into p;
  if v_kind in ('big', 'double', 'triple') then insert into public.game_events(game_id, kind, actor, amount) values (g.id, v_kind, p.user_id, v_amt); end if;
  return jsonb_build_object('kind', v_kind, 'amount', v_amt, 'score', p.score, 'targets', v_t);
end $$;
create or replace function public.game_hack(gcode text, p_target uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; t public.game_players; v_pw text; v_opts jsonb;
begin
  select * into g from public.games where code = upper(trim(gcode));
  if g.id is null or g.state <> 'live' or g.mode <> 'hack' then return jsonb_build_object('error', 'Not now'); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid() for update;
  if p.user_id is null or not coalesce(p.st->'hk', '[]'::jsonb) ? p_target::text then return jsonb_build_object('error', 'Pick one of the players shown'); end if;
  select * into t from public.game_players where game_id = g.id and user_id = p_target for update;
  if t.user_id is null then return jsonb_build_object('error', 'That player has left'); end if;
  v_pw := t.st->>'pw';
  if v_pw is null then v_pw := (public.game_words())[1 + floor(random() * 16)::int];
    update public.game_players set st = st || jsonb_build_object('pw', v_pw) where game_id = g.id and user_id = t.user_id; end if;
  select jsonb_agg(w order by random()) into v_opts from (
    select v_pw as w union all
    (select w from unnest(public.game_words()) w where w <> v_pw order by random() limit 2)) z;
  update public.game_players set st = (st - 'hk') || jsonb_build_object('ht', t.user_id, 'ho', v_opts) where game_id = g.id and user_id = p.user_id;
  return jsonb_build_object('options', v_opts, 'name', coalesce(t.nick, t.name));
end $$;
create or replace function public.game_guess(gcode text, p_word text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; t public.game_players; v_amt bigint := 0; ok boolean;
begin
  select * into g from public.games where code = upper(trim(gcode));
  if g.id is null or g.state <> 'live' or g.mode <> 'hack' then return jsonb_build_object('error', 'Not now'); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid() for update;
  if p.user_id is null or p.st->>'ht' is null then return jsonb_build_object('error', 'Pick a player to hack first'); end if;
  select * into t from public.game_players where game_id = g.id and user_id = (p.st->>'ht')::uuid for update;
  ok := t.user_id is not null and upper(p_word) = t.st->>'pw';
  if ok then
    v_amt := greatest(1, floor(t.score * (0.15 + random() * 0.20)));
    update public.game_players set score = score - v_amt, st = st || jsonb_build_object('nt', jsonb_build_object('k', 'hack', 'by', coalesce(p.nick, p.name), 'n', v_amt, 'at', clock_timestamp()))
      where game_id = g.id and user_id = t.user_id;
    insert into public.game_events(game_id, kind, actor, target, amount) values (g.id, 'hack', p.user_id, t.user_id, v_amt);
  else
    update public.game_players set st = st || jsonb_build_object('nt', jsonb_build_object('k', 'blocked', 'by', coalesce(p.nick, p.name), 'n', 0, 'at', clock_timestamp()))
      where game_id = g.id and user_id = t.user_id;
  end if;
  update public.game_players set score = score + v_amt, st = st - 'ht' - 'ho' where game_id = g.id and user_id = p.user_id returning * into p;
  return jsonb_build_object('ok', ok, 'amount', v_amt, 'score', p.score, 'word', case when ok then t.st->>'pw' else null end);
end $$;

-- Deep Sea Lab: right answer -> cast your line. A golden axolotl starts a 30-second frenzy (double catches for everyone).
create or replace function public.game_cast(gcode text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.games; p public.game_players; r numeric; v_k text; v_kg int; lo int; hi int; fz boolean; v_until timestamptz;
begin
  select * into g from public.games where code = upper(trim(gcode)) for update;
  if g.id is null or g.state <> 'live' or g.mode <> 'fish' then return jsonb_build_object('error', 'Not now'); end if;
  select * into p from public.game_players where game_id = g.id and user_id = auth.uid() for update;
  if p.user_id is null or not p.pending then return jsonb_build_object('error', 'Answer a question right first'); end if;
  fz := coalesce((g.shared->>'fz')::timestamptz, '-infinity') > now();
  r := random();
  if r < 0.07 then v_k := 'boot'; lo := 0; hi := 0;
  elsif r < 0.31 then v_k := 'sardine'; lo := 1; hi := 3;
  elsif r < 0.49 then v_k := 'clown'; lo := 2; hi := 5;
  elsif r < 0.63 then v_k := 'crab'; lo := 3; hi := 8;
  elsif r < 0.74 then v_k := 'puffer'; lo := 5; hi := 12;
  elsif r < 0.83 then v_k := 'squid'; lo := 8; hi := 20;
  elsif r < 0.89 then v_k := 'octopus'; lo := 12; hi := 30;
  elsif r < 0.93 then v_k := 'shark'; lo := 40; hi := 90;
  elsif r < 0.945 then v_k := 'whale'; lo := 100; hi := 200;
  elsif not fz then v_k := 'axolotl'; lo := 25; hi := 25;
  else v_k := 'jelly'; lo := 4; hi := 10; end if;
  v_kg := lo + floor(random() * (hi - lo + 1));
  if fz then v_kg := v_kg * 2; end if;
  if v_k = 'axolotl' then v_until := now() + interval '30 seconds';
    update public.games set shared = shared || jsonb_build_object('fz', v_until, 'fzby', coalesce(p.nick, p.name)) where id = g.id;
    insert into public.game_events(game_id, kind, actor) values (g.id, 'frenzy', p.user_id);
  elsif v_k in ('shark', 'whale') then insert into public.game_events(game_id, kind, actor, amount, target) values (g.id, 'catch_' || v_k, p.user_id, v_kg, null);
  end if;
  update public.game_players set score = score + v_kg, pending = false,
    st = st || jsonb_build_object('best', greatest(coalesce((st->>'best')::int, 0), v_kg), 'n', coalesce((st->>'n')::int, 0) + 1)
  where game_id = g.id and user_id = p.user_id returning * into p;
  return jsonb_build_object('fish', v_k, 'kg', v_kg, 'frenzy', fz, 'fz', coalesce(v_until, (g.shared->>'fz')::timestamptz), 'score', p.score);
end $$;

do $$ declare f text; begin
  foreach f in array array['game_setpw(text,text)','game_chip(text)','game_hack(text,uuid)','game_guess(text,text)','game_cast(text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
notify pgrst, 'reload schema';
