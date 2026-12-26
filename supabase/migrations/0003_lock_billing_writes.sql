-- ============================================================
-- Users may read, but not write, their plan, quota and referral count.
-- Writes come from the server (service role) or security definer functions.
-- Safe to run again on a database where it was already applied.
-- ============================================================
begin;

drop policy if exists "subs_self" on public.subscriptions;
drop policy if exists "subs_read_own" on public.subscriptions;
create policy "subs_read_own" on public.subscriptions
  for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete, truncate on public.subscriptions from anon, authenticated;

drop policy if exists "quota_self" on public.usage_quota;
drop policy if exists "quota_read_own" on public.usage_quota;
create policy "quota_read_own" on public.usage_quota
  for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete, truncate on public.usage_quota from anon, authenticated;

revoke insert, update, delete, truncate on public.profiles from anon, authenticated;
grant update (full_name, avatar_url, default_provider, default_font_pairing, brand_logo_url)
  on public.profiles to authenticated;

commit;
