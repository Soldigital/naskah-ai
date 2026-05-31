-- ============================================================
-- Naskah AI & Ebook Generator — initial schema
-- Apply in Supabase: SQL Editor → paste → Run, or `supabase db push`.
-- Mirrors docs/04-database-schema.md. NOTE: AI keys are NEVER stored here.
-- ============================================================

-- Helper: updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  default_provider text default 'gemini',
  default_font_pairing text default 'formal',
  brand_logo_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- subscriptions ----------
create table if not exists public.subscriptions (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  plan text not null default 'free',
  status text not null default 'active',
  provider text,
  external_id text,
  credits int not null default 0,
  current_period_end timestamptz,
  updated_at timestamptz default now()
);

-- ---------- usage_quota ----------
create table if not exists public.usage_quota (
  user_id uuid references public.profiles(id) on delete cascade,
  quota_date date not null default current_date,
  count int not null default 0,
  updated_at timestamptz default now(),
  primary key (user_id, quota_date)
);

-- ---------- documents (naskah) ----------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  custom_type text,
  title text,
  topic text,
  audience text,
  duration text,
  style text,
  objective text,
  cta text,
  logo_url text,
  outputs jsonb not null default '{}'::jsonb,
  provider text,
  model text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists documents_user_created_idx on public.documents (user_id, created_at desc);
create index if not exists documents_user_type_idx on public.documents (user_id, type);

-- ---------- ebooks ----------
create table if not exists public.ebooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  topic text,
  target_reader text,
  page_count int,
  chapter_count int,
  tone text,
  author text,
  tagline text,
  logo_url text,
  page_size text default 'A4',
  font_pairing text default 'formal',
  premise text,
  outline jsonb,
  toc jsonb,
  status text default 'draft',
  stage int default 1,
  html text,
  pdf_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists ebooks_user_created_idx on public.ebooks (user_id, created_at desc);

-- ---------- ebook_chapters ----------
create table if not exists public.ebook_chapters (
  id uuid primary key default gen_random_uuid(),
  ebook_id uuid not null references public.ebooks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  index int not null,
  title text,
  subchapters jsonb default '[]'::jsonb,
  body text,
  illustration jsonb,
  created_at timestamptz default now()
);
create index if not exists ebook_chapters_ebook_idx on public.ebook_chapters (ebook_id, index);

-- ---------- templates ----------
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  scope text not null default 'user',
  category text,
  name text,
  description text,
  prompt text,
  variables jsonb default '{}'::jsonb,
  is_premium boolean default false,
  created_at timestamptz default now()
);
create index if not exists templates_scope_cat_idx on public.templates (scope, category);

-- ---------- history ----------
create table if not exists public.history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text,
  ref_id uuid,
  action text,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index if not exists history_user_created_idx on public.history (user_id, created_at desc);

-- ---------- api_key_meta (NO secrets — preferences only) ----------
create table if not exists public.api_key_meta (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text,
  label text,
  is_default boolean default false,
  key_present boolean default false,
  created_at timestamptz default now()
);

-- ---------- updated_at triggers ----------
do $$ begin
  perform 1;
end $$;
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists trg_documents_updated on public.documents;
create trigger trg_documents_updated before update on public.documents
  for each row execute function public.set_updated_at();
drop trigger if exists trg_ebooks_updated on public.ebooks;
create trigger trg_ebooks_updated before update on public.ebooks
  for each row execute function public.set_updated_at();

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles       enable row level security;
alter table public.subscriptions  enable row level security;
alter table public.usage_quota    enable row level security;
alter table public.documents      enable row level security;
alter table public.ebooks         enable row level security;
alter table public.ebook_chapters enable row level security;
alter table public.templates      enable row level security;
alter table public.history        enable row level security;
alter table public.api_key_meta   enable row level security;

-- Owner-only policy generator pattern, written explicitly per table.
-- profiles: a user can see/update only their own row.
create policy "profiles_self" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "subs_self" on public.subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "quota_self" on public.usage_quota
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "documents_owner" on public.documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "ebooks_owner" on public.ebooks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "chapters_owner" on public.ebook_chapters
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "history_owner" on public.history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "apikeymeta_owner" on public.api_key_meta
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- templates: system rows readable by all; user rows owner-only.
create policy "templates_read" on public.templates
  for select using (scope = 'system' or auth.uid() = user_id);
create policy "templates_write" on public.templates
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- New-user bootstrap: create profile + subscription on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
    values (new.id, new.email,
            new.raw_user_meta_data->>'full_name',
            new.raw_user_meta_data->>'avatar_url')
    on conflict (id) do nothing;
  insert into public.subscriptions (user_id) values (new.id)
    on conflict (user_id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Daily quota: Free = 3/day, Pro = unlimited. Returns true if allowed.
-- ============================================================
create or replace function public.check_and_increment_quota()
returns boolean language plpgsql security definer set search_path = public as $$
declare
  is_pro boolean;
  today date := current_date;
  current_count int;
begin
  select (plan = 'pro' and status = 'active') into is_pro
    from public.subscriptions where user_id = auth.uid();

  if coalesce(is_pro, false) then
    return true;
  end if;

  insert into public.usage_quota (user_id, quota_date, count)
    values (auth.uid(), today, 0)
    on conflict (user_id, quota_date) do nothing;

  select count into current_count
    from public.usage_quota where user_id = auth.uid() and quota_date = today;

  if current_count >= 3 then
    return false;
  end if;

  update public.usage_quota set count = count + 1, updated_at = now()
    where user_id = auth.uid() and quota_date = today;
  return true;
end; $$;

grant execute on function public.check_and_increment_quota() to authenticated;
