-- v87: a teacher's file can belong to a chapter (for example b5), so files are grouped by chapter
alter table public.materials add column if not exists chapter text check (chapter is null or chapter ~ '^[a-z]{1,3}[0-9]{1,2}$');
