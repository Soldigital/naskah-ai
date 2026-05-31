-- ============================================================
-- Fase D — Share links + Referral
-- Apply in Supabase SQL Editor after 0001_init.sql.
-- ============================================================

-- ---------- shares (public read-only snapshots) ----------
-- Stores a self-contained snapshot of the content so the public page never
-- needs access to the RLS-protected documents/ebooks tables.
create table if not exists public.shares (
  slug text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,                 -- 'naskah' | 'ebook'
  title text,
  content text,                       -- naskah: markdown · ebook: full HTML
  content_type text default 'markdown', -- 'markdown' | 'html'
  branded boolean default true,
  created_at timestamptz default now()
);
create index if not exists shares_user_idx on public.shares (user_id, created_at desc);

alter table public.shares enable row level security;

-- Owner can manage their own shares.
create policy "shares_owner_all" on public.shares
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Anyone (incl. anonymous) can READ a share by slug.
create policy "shares_public_read" on public.shares
  for select to anon, authenticated using (true);

-- ---------- referrals ----------
-- profiles.referred_by = code (= referrer's user id) captured at signup.
alter table public.profiles add column if not exists referred_by text;
alter table public.profiles add column if not exists referral_count int not null default 0;

-- Lightweight referral log (who referred whom).
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid references public.profiles(id) on delete set null,
  referred_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz default now()
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id);

alter table public.referrals enable row level security;
create policy "referrals_owner_read" on public.referrals
  for select using (auth.uid() = referrer_id or auth.uid() = referred_id);

-- Record a referral + bump the referrer's count. Called once after signup.
create or replace function public.record_referral(ref_code text)
returns void language plpgsql security definer set search_path = public as $$
declare
  ref_uuid uuid;
begin
  if ref_code is null or ref_code = '' then return; end if;
  begin
    ref_uuid := ref_code::uuid;
  exception when others then
    return; -- invalid code format
  end;
  if ref_uuid = auth.uid() then return; end if;            -- no self-referral
  if exists (select 1 from public.referrals where referred_id = auth.uid()) then
    return;                                                 -- already referred once
  end if;
  update public.profiles set referred_by = ref_code where id = auth.uid();
  insert into public.referrals (referrer_id, referred_id) values (ref_uuid, auth.uid());
  update public.profiles set referral_count = referral_count + 1 where id = ref_uuid;
end; $$;

grant execute on function public.record_referral(text) to authenticated;
