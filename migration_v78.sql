-- Ionaura migration v78: teams in Ionaura Challenge. settings.teams = 2, 3 or 4 (nothing = everyone for themselves). Boss games are already one team.
-- The team score is the AVERAGE of its players, so teams of different sizes are fair.
alter table public.game_players add column if not exists team smallint check (team is null or team between 0 and 3);

create or replace function public.game_team_pick() returns trigger
language plpgsql security definer set search_path = public as $$
declare g public.games; k int;
begin
  select * into g from public.games where id = new.game_id for update;
  k := case when coalesce(g.settings->>'teams', '') ~ '^[2-4]$' and g.mode <> 'boss' then (g.settings->>'teams')::int end;
  if k is null then new.team := null; return new; end if;
  if exists (select 1 from public.game_players where game_id = new.game_id and user_id = new.user_id) then return new; end if;
  select t into new.team from generate_series(0, k - 1) t
    order by (select count(*) from public.game_players p where p.game_id = new.game_id and p.team = t), random() limit 1;
  return new;
end $$;
revoke all on function public.game_team_pick() from public, anon, authenticated;
drop trigger if exists game_team_pick on public.game_players;
create trigger game_team_pick before insert on public.game_players for each row execute function public.game_team_pick();

create or replace function public.game_teams(p_game uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_agg(jsonb_build_object('t', t, 'n', n, 'avg', a) order by t)
  from public.games g cross join lateral generate_series(0, (g.settings->>'teams')::int - 1) t
  cross join lateral (select count(*)::int n, coalesce(round(avg(score)), 0)::bigint a from public.game_players p where p.game_id = g.id and p.team = t) x
  where g.id = p_game and coalesce(g.settings->>'teams', '') ~ '^[2-4]$' and g.mode <> 'boss';
$$;
revoke all on function public.game_teams(uuid) from public, anon, authenticated;

-- the teacher moves one player, or mixes all the teams again (only in the lobby)
create or replace function public.game_set_team(p_game uuid, p_user uuid, p_team int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g public.games;
begin
  select * into g from public.games where id = p_game and host_id = auth.uid() for update;
  if g.id is null or g.state <> 'lobby' or coalesce(g.settings->>'teams', '') !~ '^[2-4]$' then return jsonb_build_object('error', 'Teams can be changed only before the start'); end if;
  if p_user is null then
    update public.game_players p set team = x.t from (select user_id, ((row_number() over (order by random())) - 1) % (g.settings->>'teams')::int as t from public.game_players where game_id = g.id) x
      where p.game_id = g.id and p.user_id = x.user_id;
  else
    if p_team is null or p_team < 0 or p_team >= (g.settings->>'teams')::int then return jsonb_build_object('error', 'No such team'); end if;
    update public.game_players set team = p_team where game_id = g.id and user_id = p_user;
  end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.game_set_team(uuid,uuid,int) from public, anon;
grant execute on function public.game_set_team(uuid,uuid,int) to authenticated;

-- what a player sees (as v39, plus their team and the team scores)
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
    'me', jsonb_build_object('score', p.score, 'correct', p.correct, 'answered', p.answered, 'streak', p.streak, 'pending', p.pending, 'st', p.st, 'rank', v_rank, 'players', v_n, 'name', p.name, 'nick', p.nick, 'av', p.av, 'team', p.team),
    'teams', case when p.team is not null then public.game_teams(g.id) end,
    'questions', v_q);
end $$;
notify pgrst, 'reload schema';
