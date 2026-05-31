# 15 — Subscription System

Free vs Pro, daily-quota enforcement, and payments. Designed for a BYOK world where monetization is about
*quality & convenience*, not token access.

> **Implemented model (current): PRO-ONLY.** The Free 3/day tier was removed — generation (naskah & ebook)
> is **gated behind Pro** (hard wall). Non-Pro users see the app but the Generate action routes to `/app/pro`.
> Pro is a **one-time LIFETIME** unlock: normal **Rp 349.000**, promo **Rp 149.000** (charged). Payment via
> **Xendit Sandbox** (Netlify Functions `create-invoice` + `xendit-webhook`) + dev-only `simulate-pro`.
> Lifetime = `subscriptions.plan='pro'`, `status='active'`, `current_period_end=null`.
>
> **Admin/creator allowlist:** emails in `src/lib/admin.ts` (+ mirror in `netlify/functions/_admin.ts`) are
> treated as Pro automatically (no subscriptions row needed). Pro perks: unlimited generate, ebook image
> illustrations (Pexels/Pixabay via `image-search` function), branding removal on PDF.
>
> `usage_quota` table + `check_and_increment_quota()` remain in the DB but are no longer called by the client.

## 1. Plans & entitlements

| Capability | Free | Pro |
|------------|------|-----|
| Generate / day | **3** | **Unlimited** |
| Naskah generator (all types) | ✅ | ✅ |
| Teleprompter | ✅ | ✅ |
| Ebook generator | ✅ (standard) | ✅ (premium) |
| PDF export | standard (client Paged.js) | **premium** (Puppeteer microservice) |
| Export HTML / DOCX | basic | ✅ full |
| Branding removal (no "Made with" badge) | ❌ | ✅ |
| Templates | free set | **all + premium** |
| Priority / future automation | ❌ | ✅ |

**Add-on — Credit packs (no-key mode):** users without an API key buy credits; generation runs via the
operator key (`no-key-generate` function). Orthogonal to Free/Pro.

## 2. Quota enforcement
- Single source of truth: Postgres `check_and_increment_quota()` (Free=3/day; Pro bypasses). See
  [04-database-schema.md](04-database-schema.md).
- Frontend calls it via RPC **before** each generation; on `false` → upsell sheet.
- `usage_quota` resets implicitly per `quota_date` (new row/day).

```mermaid
flowchart TD
  G[Generate clicked] --> RPC[rpc check_and_increment_quota]
  RPC -- true --> RUN[run generation]
  RPC -- false --> UP[Upsell: Upgrade to Pro]
```

## 3. Payment providers
- **Stripe** — global cards/subscriptions, customer portal for self-serve manage/cancel.
- **Midtrans / Xendit** — Indonesia (GoPay, OVO, bank transfer, QRIS) — important for local conversion.
- Choose provider per region at checkout; both write to the same `subscriptions` table via webhook.

## 4. Billing flow

```mermaid
flowchart TD
  P[Subscription page] --> CO[Create checkout session]
  CO --> PAY[Hosted checkout - Stripe/Midtrans/Xendit]
  PAY --> WH[Webhook -> /payment-webhook netlify fn]
  WH --> VERIFY[Verify signature]
  VERIFY --> UPD[Update subscriptions: plan, status, period_end, external_id]
  UPD --> ENT[Client refreshes entitlements]
```

- Webhook function uses Supabase **service role** (server-only) to update rows; idempotent on event id.
- Handle events: created, renewed, payment_failed (→ past_due), canceled (→ downgrade at period end).

## 5. Entitlement checks (client)
```ts
const { plan, status } = useSubscription();
const isPro = plan === 'pro' && status === 'active';
// gate premium PDF, branding removal, premium templates, unlimited generate
```
Never trust client alone for *generation limits* — the DB function is authoritative. UI gating is for UX.

## 6. Branding removal
- Free exports include a subtle footer badge "Made with Naskah AI" (also a viral hook).
- `isPro` removes it. Enforced in the layout/template builder.

## 7. Pricing & lifecycle
- Monthly + annual (annual ~2 months free).
- Grace period on payment failure before downgrade.
- Proration handled by provider (Stripe) where supported.
- Dunning emails via provider.

## 8. Edge cases
- Mid-cycle upgrade → immediate Pro entitlements.
- Cancel → keep Pro until `current_period_end`, then auto-downgrade (status check at runtime).
- Refunds per policy in [02-brd.md](02-brd.md).
- Credits never expire silently — show balance + low-credit warnings.
