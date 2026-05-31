# 17 — Security Checklist

The defining constraint: **AI keys live client-side**. That removes server key-storage liability but makes
**browser security (XSS/CSP)** and **Supabase RLS** the critical controls.

## 1. Client-side API key handling (BYOK)
- [ ] Store keys **memory-first**; persist to `localStorage` only if user opts in.
- [ ] Optional **passphrase encryption** of persisted keys (WebCrypto AES-GCM; passphrase never stored).
- [ ] **Never** send keys to our backend, logs, analytics, or error trackers.
- [ ] Scrub keys from error reports (Sentry beforeSend) and from any request bodies we capture.
- [ ] Keys go **only** to the provider's official endpoint over HTTPS.
- [ ] "Forget key on logout" + per-device disclosure ("stored only on this device").
- [ ] `api_key_meta` table stores **no secret** — preferences/flags only.

## 2. XSS — AI-generated HTML is the #1 risk
- [ ] **Sanitize all model output** before rendering (DOMPurify or equivalent) — ebooks render HTML.
- [ ] Never `dangerouslySetInnerHTML` raw model text; sanitize first, allowlist tags/attrs.
- [ ] Escape user/model text injected into HTML templates (cover, chapters).
- [ ] Strip `<script>`, event handlers, `javascript:` URLs, external `<iframe>`.

## 3. Content Security Policy (CSP)
Set via `netlify.toml` headers. Tight but allows provider APIs + images.
```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data: https: res.cloudinary.com;
connect-src 'self'
  https://*.supabase.co
  https://generativelanguage.googleapis.com
  https://api.openai.com
  https://api.anthropic.com
  https://openrouter.ai;
frame-ancestors 'none';
base-uri 'self';
```
- [ ] No inline scripts (avoid `unsafe-inline` for `script-src`).
- [ ] `connect-src` limited to Supabase + the four AI providers (+ payment domains).
- [ ] `frame-ancestors 'none'`, `X-Frame-Options DENY`.

## 4. Supabase / authorization
- [ ] **RLS enabled on every table**; owner-only policies; tested with a non-owner.
- [ ] Service-role key used **only** in Netlify Functions (server), never shipped to client.
- [ ] Quota function is `security definer` and scoped to `auth.uid()`.
- [ ] Storage buckets private; access via signed URLs.
- [ ] Validate JWT in functions that mutate (e.g. `render-pdf` checks Pro).

## 5. Payments
- [ ] Verify webhook signatures (Stripe/Midtrans/Xendit) before mutating subscriptions.
- [ ] Idempotent webhook handling (dedupe event id).
- [ ] Never trust client-claimed plan for limits — DB is source of truth.

## 6. Server-side fetch (Pro PDF / logo)
- [ ] Validate logo URL host + content-type + size before fetch (anti-SSRF) in the microservice.
- [ ] Sanitize incoming HTML to the PDF service; cap page count/size; timeout renders.
- [ ] Microservice only reachable from the Netlify function (shared secret / allowlist).

## 7. Auth hygiene
- [ ] Email confirmation on; generic messages on reset (no enumeration).
- [ ] Rate-limit auth + generation endpoints.
- [ ] HTTPS everywhere; secure cookies/storage; short-lived tokens (Supabase default refresh).

## 8. Dependencies & supply chain
- [ ] Lockfile committed; `npm audit`/Dependabot in CI.
- [ ] Pin/review Puppeteer + Chromium versions.
- [ ] Minimal third-party scripts on the page (each is XSS surface).

## 9. Privacy & data
- [ ] Privacy policy states we don't store AI keys; list what we store (profile, documents, history).
- [ ] User can delete account → cascade delete owned data.
- [ ] No PII in logs.

## 10. Pre-launch security review
- [ ] Run a security review of the diff (see `/security-review`).
- [ ] Manual XSS test with adversarial AI output.
- [ ] RLS test matrix (owner vs non-owner vs anon).
- [ ] CSP report-only trial before enforce.
