-- Ionaura migration v26: share term reports with parents and the student.
alter table public.student_notes add column if not exists shared_at timestamptz;

create or replace function public.share_report(nid uuid, share boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.student_notes set shared_at = case when share then now() else null end
  where id = nid and kind = 'report' and author_id = auth.uid();
  if not found then raise exception 'Report not found'; end if;
end $$;
revoke all on function public.share_report(uuid, boolean) from public, anon;
grant execute on function public.share_report(uuid, boolean) to authenticated;

-- shared reports for a student (the student themselves, or a linked parent)
create or replace function public.shared_reports(sid uuid) returns table(id uuid, term text, body text, shared_at timestamptz, author text)
language sql stable security definer set search_path = public as $$
  select n.id, n.term, n.body, n.shared_at, p.full_name from public.student_notes n left join public.profiles p on p.id = n.author_id
  where n.student_id = sid and n.kind = 'report' and n.shared_at is not null and (sid = auth.uid() or public.is_parent_of(sid))
  order by n.shared_at desc;
$$;
revoke all on function public.shared_reports(uuid) from public, anon;
grant execute on function public.shared_reports(uuid) to authenticated;
notify pgrst, 'reload schema';
