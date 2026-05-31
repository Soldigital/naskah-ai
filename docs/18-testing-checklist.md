# 18 — Testing Checklist

Layered tests. Emphasis on the risky bits: AI adapters, quota, RLS, print fidelity, teleprompter, security.

## 1. Tooling
- **Unit/integration:** Vitest + React Testing Library.
- **E2E:** Playwright (also reused for print/visual checks).
- **Visual/print regression:** Playwright screenshots / pixel diff of rendered PDF pages.
- **Lint/type:** ESLint + `tsc --noEmit` in CI.

## 2. Unit
- [ ] AI adapter: each provider maps request/response correctly (mock fetch); error normalization
      (`invalid_key`, `rate_limited`, `network`).
- [ ] Keystore: set/get/remove; passphrase encrypt/decrypt round-trip; never persists when `persist:false`.
- [ ] Prompt builders: produce expected prompts per naskah type + `Other`.
- [ ] Cloudinary `validateLogoUrl`: accepts png/jpg/jpeg/webp + cloudinary host; rejects http, bad ext, broken.
- [ ] Quota logic (client wrapper) handles true/false; export utils (txt/html/docx) produce valid output.
- [ ] HTML sanitizer strips scripts/handlers/js: URLs.

## 3. Integration
- [ ] Auth: signup/login/logout/reset against a Supabase test project.
- [ ] RLS matrix: owner can CRUD own rows; non-owner blocked; anon blocked; system templates readable.
- [ ] Quota function: 4th generation in a day blocked for Free; Pro unlimited; resets next day.
- [ ] Document/ebook persistence + resume (stage restore).

## 4. E2E (Playwright)
- [ ] Onboarding: set BYOK key (mock provider) → reach dashboard.
- [ ] Naskah: pick type → fill form → generate (mocked stream) → see 5 output tabs → export TXT/PDF →
      send to teleprompter.
- [ ] Teleprompter: play/pause/restart, speed/size change, mirror H/V, fullscreen, dark/light.
- [ ] Ebook: form → stage 1 outline → edit → stages 2–6 → download PDF/HTML/DOCX (mocked AI).
- [ ] Quota gate: Free user blocked on 4th generate → upsell.
- [ ] Billing: checkout (test mode) → webhook → entitlements update → premium PDF unlocked.

## 5. Print / PDF fidelity
- [ ] A4 + A5 page size, margins (inside/outside mirroring), page numbers, running header logo.
- [ ] Both font pairings render with embedded fonts (no fallback flash).
- [ ] Chapter page breaks; `figure` not split; justify + line-height 1.5.
- [ ] Client (Paged.js) vs microservice (Puppeteer) output parity within tolerance.
- [ ] Branding present on Free (badge) and removed on Pro.

## 6. Cross-browser / device
- [ ] Chrome, Safari (incl. iOS), Firefox, Edge.
- [ ] Mobile: teleprompter scroll smooth, Wake Lock, fullscreen, safe areas.
- [ ] Responsive: 360px → desktop; bottom nav ↔ sidebar.

## 7. Performance
- [ ] Lighthouse mobile ≥ 90 (landing + app shell).
- [ ] Streaming output appears < 2s; long ebook generation shows progress, never frozen.
- [ ] Large ebook PDF render within acceptable time / offloaded to microservice above threshold.

## 8. Security (see [17](17-security-checklist.md))
- [ ] XSS with adversarial AI HTML is neutralized.
- [ ] Keys never appear in network logs/Sentry/requests to our backend.
- [ ] CSP blocks disallowed `connect-src`/`script-src`.
- [ ] Webhook signature verification rejects forged events.

## 9. Accessibility
- [ ] Keyboard nav through forms + teleprompter; visible focus.
- [ ] Contrast AA; labels + aria-describedby on errors.
- [ ] `prefers-reduced-motion` honored.

## 10. CI gate
- [ ] typecheck + lint + unit + integration must pass to merge; e2e on main/nightly; visual diffs reviewed.
