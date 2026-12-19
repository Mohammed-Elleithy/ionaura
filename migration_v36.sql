-- Ionaura migration v36: three more game modes (Atom Race, Team Battle, Lab Mystery).
alter table public.games drop constraint if exists games_mode_check;
alter table public.games add constraint games_mode_check check (mode in ('quickfire','streak','boss','race','team','mystery'));
notify pgrst, 'reload schema';
