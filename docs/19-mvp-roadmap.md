# 19 — MVP Roadmap

**Recommended build order: Naskah-first.** It ships the highest value for the least complexity and builds the
shared foundation (auth, BYOK adapter, export pipeline, design system) that the ebook engine later reuses.

## Phase 0 — Foundation
**Goal:** a deployable, authenticated shell that can call AI.
- Repo scaffold (Vite + React + TS), design tokens/theme, app shell + nav ([06](06-uiux-blueprint.md), [08](08-dashboard-blueprint.md)).
- Supabase project, schema + RLS + quota function ([04](04-database-schema.md)).
- Auth: Google + email/password + reset ([10](10-authentication-flow.md)).
- BYOK setup UI + unified `generate()`/`generateStream()` adapter for all 4 providers ([09](09-api-documentation.md)).
- Netlify deploy + CSP headers ([16](16-deployment-strategy.md), [17](17-security-checklist.md)).
- **Exit criteria:** user signs in, saves a key, runs a test generation; deployed to Netlify.

## Phase 1 — Naskah MVP (the wedge)
**Goal:** end-to-end naskah value.
- Type picker (all types + `Other`) + input form ([01](01-prd.md)).
- Generate → 5 output variants (Lengkap/Outline/Highlight/Ringkas/Panjang), streaming.
- Per-section copy/edit/regenerate; autosave to Riwayat ([08](08-dashboard-blueprint.md)).
- **Teleprompter** with all controls + export ([13](13-teleprompter-architecture.md)).
- Export **TXT** + **client-side PDF** (Paged.js) for naskah ([11](11-pdf-generation-architecture.md)).
- Seed **template library** (kill blank page) ([08](08-dashboard-blueprint.md)).
- **Exit criteria:** a creator goes idea → naskah → teleprompter → export, mobile-first.

## Phase 2 — Ebook + Premium PDF
**Goal:** the high-"wow" engine.
- Ebook form + 6-stage flow with resume ([12](12-ebook-rendering-architecture.md)).
- Outline editor; parallel chapter generation; illustration selection + manual swap.
- HTML layout templates + branding (logo placement) + Cloudinary validation ([14](14-cloudinary-integration.md)).
- PDF (A4/A5) via Paged.js; **Puppeteer microservice** for premium PDF ([11](11-pdf-generation-architecture.md), [16](16-deployment-strategy.md)).
- Export **HTML** + **DOCX**.
- **Exit criteria:** generate a complete branded ebook and download a clean A4 PDF.

## Phase 3 — Monetization
**Goal:** revenue + sustainable limits.
- Free/Pro plans + daily quota gate live ([15](15-subscription-system.md)).
- Payments: Stripe + Midtrans/Xendit; webhook → entitlements.
- Branding removal (Pro); premium PDF gating; premium templates.
- **Exit criteria:** a user upgrades and unlocks Pro features end-to-end.

## Phase 4 — Growth foundations
**Goal:** viral + retention basics (overlaps Scale-Up doc).
- Shareable read-only links + "Made with Naskah AI" badge; referral.
- Usage stats/streaks; richer template library.
- **Exit criteria:** share + referral loops measurable.

## Cross-phase quality bars
- Mobile-first verified each phase; streaming + progress everywhere; autosave/resume.
- Security: sanitize AI HTML, CSP, RLS tested before any public launch ([17](17-security-checklist.md)).
- Testing layers grow with each phase ([18](18-testing-checklist.md)).

## Suggested sequencing (indicative)
| Phase | Rough size | Key risk to retire |
|-------|-----------|--------------------|
| 0 Foundation | small–med | auth + BYOK adapter + RLS |
| 1 Naskah MVP | medium | generation UX + teleprompter + client PDF |
| 2 Ebook | large | multi-stage orchestration + print fidelity |
| 3 Monetization | medium | payments + quota correctness |
| 4 Growth | small–med | viral loops |

> Ship Phase 0+1 first as a public beta to validate the wedge before investing in the heavier ebook engine.
