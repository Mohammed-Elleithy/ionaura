-- Ionaura migration v35: game_info also tells players whether the teacher chose fun nicknames.
create or replace function public.game_info(gcode text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when public.can_play(gcode) then
    (select jsonb_build_object('id', g.id, 'code', g.code, 'mode', g.mode, 'title', g.title, 'state', g.state, 'host', p.full_name,
       'calm', coalesce((g.settings->>'calm')::boolean, false), 'names', coalesce(g.settings->>'names', 'real'))
     from public.games g join public.profiles p on p.id = g.host_id where g.code = upper(gcode)) end;
$$;
notify pgrst, 'reload schema';
