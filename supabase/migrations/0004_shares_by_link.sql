-- ============================================================
-- A share opens only for someone who has its link.
-- Before this, anyone could list every row in public.shares.
-- Visitors now read through get_share(slug), which returns one row at most
-- and never the owner's id. Owners keep full access to their own rows.
-- ============================================================
begin;

create or replace function public.get_share(p_slug text)
returns table (slug text, kind text, title text, content text,
               content_type text, branded boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select s.slug, s.kind, s.title, s.content, s.content_type, s.branded, s.created_at
  from public.shares s
  where s.slug = p_slug;
$$;
revoke execute on function public.get_share(text) from public;
grant execute on function public.get_share(text) to anon, authenticated;

drop policy if exists "shares_public_read" on public.shares;
revoke all on public.shares from anon;

commit;
