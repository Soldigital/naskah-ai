# 04 — Database Schema (Supabase / Postgres)

All tables live in the `public` schema, owned per-user, and protected by **Row Level Security (RLS)**.
Auth users come from Supabase `auth.users`. **We never store AI API keys** — `api_key_meta` holds
*preferences only* (keys are client-side; see [17](17-security-checklist.md)).

## 1. Entity overview

```mermaid
erDiagram
  auth_users ||--|| profiles : has
  profiles ||--o{ documents : owns
  profiles ||--o{ ebooks : owns
  ebooks ||--o{ ebook_chapters : contains
  profiles ||--o{ templates : owns
  profiles ||--o{ history : logs
  profiles ||--|| subscriptions : has
  profiles ||--|| usage_quota : has
  profiles ||--o{ api_key_meta : configures
```

## 2. Tables

### profiles
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | = `auth.users.id` |
| email | text | mirror of auth email |
| full_name | text | |
| avatar_url | text | |
| default_provider | text | gemini\|openai\|claude\|openrouter |
| default_font_pairing | text | formal\|modern |
| brand_logo_url | text | last-used logo |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | |

### documents  (naskah)
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | default gen_random_uuid() |
| user_id | uuid FK→profiles.id | |
| type | text | pidato…blog, or `Other` |
| custom_type | text | when type='Other' |
| title | text | Judul |
| topic | text | Topik |
| audience | text | |
| duration | text | |
| style | text | Gaya Bahasa |
| objective | text | Tujuan |
| cta | text | |
| logo_url | text | |
| outputs | jsonb | `{lengkap, outline, highlight, ringkas, panjang}` |
| provider | text | provider used |
| model | text | model used |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### ebooks
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK | |
| title | text | Judul Ebook |
| topic | text | |
| target_reader | text | |
| page_count | int | Jumlah Halaman |
| chapter_count | int | Jumlah Bab |
| tone | text | |
| author | text | Penulis |
| tagline | text | |
| logo_url | text | |
| page_size | text | A4\|A5 |
| font_pairing | text | formal\|modern |
| premise | text | stage 1 |
| outline | jsonb | stage 1 |
| toc | jsonb | stage 1 |
| status | text | draft\|generating\|complete\|failed |
| stage | int | 1–6 (resume point) |
| html | text | stage 4 output (sanitized) |
| pdf_url | text | Supabase Storage path (optional) |
| created_at / updated_at | timestamptz | |

### ebook_chapters
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| ebook_id | uuid FK→ebooks.id | cascade delete |
| user_id | uuid FK | denormalized for RLS |
| index | int | order |
| title | text | |
| subchapters | jsonb | `[{title, body}]` |
| body | text | chapter content |
| illustration | jsonb | `{source, url, alt, license}` |
| created_at | timestamptz | |

### templates
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK (nullable) | null = system/seed template |
| scope | text | system\|user |
| category | text | naskah type or 'ebook' |
| name | text | |
| description | text | |
| prompt | text | the prompt body |
| variables | jsonb | placeholders |
| is_premium | bool | Pro-only |
| created_at | timestamptz | |

### history
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK | |
| kind | text | naskah\|ebook |
| ref_id | uuid | documents.id or ebooks.id |
| action | text | generate\|export\|share |
| meta | jsonb | provider, model, format, etc. |
| created_at | timestamptz | |

### subscriptions
| Column | Type | Notes |
|--------|------|-------|
| user_id | uuid PK FK | one row per user |
| plan | text | free\|pro |
| status | text | active\|past_due\|canceled |
| provider | text | stripe\|midtrans\|xendit |
| external_id | text | customer/subscription id |
| credits | int | for no-key mode |
| current_period_end | timestamptz | |
| updated_at | timestamptz | |

### usage_quota
| Column | Type | Notes |
|--------|------|-------|
| user_id | uuid PK FK | |
| quota_date | date | the day this counter applies to |
| count | int | generations today |
| updated_at | timestamptz | |

### api_key_meta  (NO keys stored — preferences only)
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK | |
| provider | text | gemini\|openai\|claude\|openrouter |
| label | text | user's nickname for the key |
| is_default | bool | |
| key_present | bool | UI hint only; actual key in browser |
| created_at | timestamptz | |

> **Never** add a `key`/`secret` column. Keys live client-side only.

## 3. Indexes
- `documents (user_id, created_at desc)`, `documents (user_id, type)`
- `ebooks (user_id, created_at desc)`, `ebook_chapters (ebook_id, index)`
- `history (user_id, created_at desc)`
- `templates (scope, category)`
- `usage_quota (user_id, quota_date)` unique

## 4. RLS policies (pattern)

Enable RLS on every table. Owner-only access; system templates readable by all.

```sql
alter table documents enable row level security;

create policy "owner_select" on documents
  for select using (auth.uid() = user_id);
create policy "owner_insert" on documents
  for insert with check (auth.uid() = user_id);
create policy "owner_update" on documents
  for update using (auth.uid() = user_id);
create policy "owner_delete" on documents
  for delete using (auth.uid() = user_id);
```

Templates: system rows readable by everyone, user rows owner-only.
```sql
create policy "templates_read" on templates
  for select using (scope = 'system' or auth.uid() = user_id);
```

## 5. Quota enforcement function

A `security definer` function that atomically checks the daily limit (Free = 3) and increments.
Pro users bypass the cap.

```sql
create or replace function check_and_increment_quota()
returns boolean
language plpgsql
security definer
as $$
declare
  is_pro boolean;
  today date := current_date;
  current_count int;
begin
  select (plan = 'pro' and status = 'active') into is_pro
    from subscriptions where user_id = auth.uid();

  if coalesce(is_pro, false) then
    return true;  -- unlimited
  end if;

  insert into usage_quota (user_id, quota_date, count)
    values (auth.uid(), today, 0)
    on conflict (user_id, quota_date) do nothing;

  select count into current_count
    from usage_quota where user_id = auth.uid() and quota_date = today;

  if current_count >= 3 then
    return false;  -- limit reached
  end if;

  update usage_quota set count = count + 1, updated_at = now()
    where user_id = auth.uid() and quota_date = today;
  return true;
end;
$$;
```

Call via Supabase RPC before each generation; block + upsell when it returns `false`.

## 6. Triggers
- `profiles` auto-created on new `auth.users` (Supabase trigger / function `handle_new_user`).
- `updated_at` maintained by a `moddatetime`-style trigger on mutable tables.
- On `ebooks` delete → cascade `ebook_chapters`.

## 7. Storage buckets
- `logos` (optional cache of validated logos) — but primary is the user's Cloudinary URL.
- `exports` (optional) — store generated PDFs for Pro (signed URLs); otherwise download client-side only.
