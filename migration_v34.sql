-- Ionaura migration v34: Ionaura Challenge, live classroom games.
-- A game runs over a PRIVATE Supabase Realtime channel "game:<CODE>". Only the host teacher and students in that
-- teacher's classes (or co-taught classes) can read or send on it. Results are saved by the host at the end.
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  mode text not null check (mode in ('quickfire','streak','boss')),
  title text check (char_length(title) <= 120),
  settings jsonb not null default '{}'::jsonb,
  state text not null default 'lobby' check (state in ('lobby','live','ended')),
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create index if not exists games_host on public.games (host_id, created_at desc);
alter table public.games enable row level security;

create table if not exists public.game_results (
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score int not null default 0,
  correct int not null default 0,
  answered int not null default 0,
  rank int,
  missed jsonb not null default '[]'::jsonb,
  primary key (game_id, user_id)
);
alter table public.game_results enable row level security;

-- may the current user take part in game <code>?
create or replace function public.can_play(gcode text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.games g where g.code = upper(gcode) and g.state <> 'ended' and (
    g.host_id = auth.uid()
    or exists (select 1 from public.profiles p join public.classes c on c.id = p.class_id
               where p.id = auth.uid() and p.role = 'student'
                 and (c.teacher_id = g.host_id or exists (select 1 from public.class_teachers ct where ct.class_id = c.id and ct.teacher_id = g.host_id)))));
$$;
revoke all on function public.can_play(text) from public, anon;
grant execute on function public.can_play(text) to authenticated;

-- what a joining student is allowed to know about a game
create or replace function public.game_info(gcode text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when public.can_play(gcode) then
    (select jsonb_build_object('id', g.id, 'code', g.code, 'mode', g.mode, 'title', g.title, 'state', g.state, 'host', p.full_name, 'calm', coalesce((g.settings->>'calm')::boolean, false))
     from public.games g join public.profiles p on p.id = g.host_id where g.code = upper(gcode)) end;
$$;
revoke all on function public.game_info(text) from public, anon;
grant execute on function public.game_info(text) to authenticated;

drop policy if exists games_host on public.games;
create policy games_host on public.games for all to authenticated
  using (host_id = auth.uid()) with check (host_id = auth.uid() and exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher'));
grant select, insert, update, delete on public.games to authenticated;

drop policy if exists gres_host on public.game_results;
create policy gres_host on public.game_results for all to authenticated
  using (exists (select 1 from public.games g where g.id = game_id and g.host_id = auth.uid()))
  with check (exists (select 1 from public.games g where g.id = game_id and g.host_id = auth.uid()));
drop policy if exists gres_own on public.game_results;
create policy gres_own on public.game_results for select to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.game_results to authenticated;

-- Realtime authorization for private game channels
do $$ begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists ionaura_game_read on realtime.messages';
    execute $p$create policy ionaura_game_read on realtime.messages for select to authenticated
      using (realtime.topic() like 'game:%' and public.can_play(split_part(realtime.topic(), ':', 2)))$p$;
    execute 'drop policy if exists ionaura_game_send on realtime.messages';
    execute $p$create policy ionaura_game_send on realtime.messages for insert to authenticated
      with check (realtime.topic() like 'game:%' and public.can_play(split_part(realtime.topic(), ':', 2)))$p$;
  end if;
end $$;
notify pgrst, 'reload schema';
