# 16 — Deployment Strategy

Lean JAMstack: **Netlify** (static frontend + functions) + **Supabase** (DB/Auth/Storage) + an **optional**
PDF microservice (Phase 2).

## 1. Environments
| Env | Frontend | Supabase | Notes |
|-----|----------|----------|-------|
| Local | `vite dev` | dev project | `.env` from `.env.example` |
| Preview | Netlify deploy preview (per PR) | dev/staging project | auto on PR |
| Production | Netlify prod | prod project | custom domain |

## 2. Frontend (Netlify)
- `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"
  functions = "netlify/functions"

[[redirects]]      # SPA fallback
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]        # security headers + CSP (see 17)
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```
- Env vars in Netlify UI: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, payment publishable keys.
- **Never** put service-role key or AI keys in the frontend build.

## 3. Functions (Netlify)
- `payment-webhook` (billing), `render-pdf` (Pro), `no-key-generate` (credits) — Node runtime.
- Function-only secrets (server scope): `SUPABASE_SERVICE_ROLE_KEY`, Stripe/Midtrans secret + webhook secret,
  `PDF_SERVICE_URL`, operator AI key (no-key mode).

## 4. Supabase
- Separate **dev** and **prod** projects.
- Schema/RLS/functions via `supabase/migrations` (versioned SQL); apply with Supabase CLI in CI.
- Seed templates via `supabase/seed`.
- Configure Auth providers (Google + email), Site URL + redirect URLs per environment.
- Storage buckets: `logos`, `exports` (private; signed URLs).

## 5. PDF microservice (Phase 2, optional)
- Container (`services/pdf/Dockerfile`) with Chromium + Puppeteer/Playwright.
- Deploy to **Render / Railway / Fly.io** (small instance, autosleep ok for low volume).
- Secured: only callable by Netlify `render-pdf` function (shared secret / network allowlist), which checks Pro.
- Health check + concurrency limit + max page guard.

## 6. CI/CD
- GitHub → Netlify auto-deploy (preview per PR, prod on `main`).
- CI steps: typecheck, lint, unit tests, build; apply Supabase migrations to staging on merge; promote to prod.
- Microservice: separate pipeline (build image → deploy) on its own changes.

## 7. Domains & TLS
- Custom domain on Netlify (auto TLS). Configure Supabase Auth redirect/site URLs to match.

## 8. Observability
- Frontend error tracking (e.g. Sentry) — scrub any key material.
- Function logs (Netlify) + alerts on webhook failures.
- Supabase logs/metrics; Storage usage alerts.
- Uptime check on the PDF microservice.

## 9. Rollback & backups
- Netlify instant rollback to previous deploy.
- Supabase automated backups (PITR on paid tier); test restores.
- Migrations are forward-only with documented down-notes.

## 10. Cost posture
- MVP runs on free/low tiers (Netlify + Supabase). Microservice is the only always-ish cost and only exists
  once premium PDF ships — can autosleep to near-zero at low volume.
