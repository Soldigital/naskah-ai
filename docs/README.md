# Naskah AI & Ebook Generator — Development Blueprint

> Complete, production-ready blueprint for an AI-powered SaaS that generates professional scripts
> (*naskah*) and ebooks, with a built-in teleprompter, PDF/TXT/HTML/DOCX export, AI illustration
> integration, and brand identity system.

This `docs/` folder is the **single source of truth** for the product before any code is written.
Read it in order, or jump to what you need.

---

## How to read this

1. Start with **[00-product-audit.md](00-product-audit.md)** — what to build, what to fix, where the money is.
2. Then **[19-mvp-roadmap.md](19-mvp-roadmap.md)** — the phased build plan.
3. Then the rest as needed during implementation.

## Document index

| # | Document | Purpose |
|---|----------|---------|
| 00 | [Product Audit](00-product-audit.md) | Pre-development audit: gaps, bottlenecks, monetization, viral, automation |
| 01 | [PRD](01-prd.md) | Product Requirement Document — features, personas, acceptance criteria |
| 02 | [BRD](02-brd.md) | Business Requirement Document — market, pricing, KPIs, risks |
| 03 | [User Flow](03-user-flow.md) | End-to-end flows (auth, naskah, ebook, teleprompter, billing) |
| 04 | [Database Schema](04-database-schema.md) | Supabase Postgres tables, relationships, RLS policies |
| 05 | [Folder Structure](05-folder-structure.md) | Repository & app layout |
| 06 | [UI/UX Blueprint](06-uiux-blueprint.md) | Design system, tokens, components, mobile-first |
| 07 | [Landing Page Blueprint](07-landing-page-blueprint.md) | Marketing site structure & copy |
| 08 | [Dashboard Blueprint](08-dashboard-blueprint.md) | App shell & all 8 menu screens |
| 09 | [API Documentation](09-api-documentation.md) | AI adapters, data contracts, function endpoints |
| 10 | [Authentication Flow](10-authentication-flow.md) | Supabase Auth + Google OAuth + email/password |
| 11 | [PDF Generation Architecture](11-pdf-generation-architecture.md) | Both options compared + recommendation |
| 12 | [Ebook Rendering Architecture](12-ebook-rendering-architecture.md) | 6-stage flow, illustrations, layout |
| 13 | [Teleprompter Architecture](13-teleprompter-architecture.md) | Player, controls, mirroring, export |
| 14 | [Cloudinary Integration](14-cloudinary-integration.md) | Logo URL validation & placement |
| 15 | [Subscription System](15-subscription-system.md) | Free/Pro, quotas, payments |
| 16 | [Deployment Strategy](16-deployment-strategy.md) | Netlify + Supabase + PDF microservice CI/CD |
| 17 | [Security Checklist](17-security-checklist.md) | Client-side keys, RLS, CSP, sanitization |
| 18 | [Testing Checklist](18-testing-checklist.md) | Unit/integration/e2e/print-fidelity |
| 19 | [MVP Roadmap](19-mvp-roadmap.md) | Phased build plan (Naskah-first) |
| 20 | [Scale-Up Roadmap](20-scaleup-roadmap.md) | Post-MVP growth, automation, monetization |

---

## Decision log (cross-document constants)

These decisions are fixed across all documents. If one changes, update it everywhere.

| Decision | Value | Rationale |
|----------|-------|-----------|
| **Frontend** | React + TypeScript (Vite) | Fast DX, static build for Netlify |
| **Hosting** | Netlify | Static frontend + serverless functions |
| **DB / Auth / Storage** | Supabase (Postgres) | Managed Postgres, RLS, Auth, Storage in one |
| **Auth methods** | Google OAuth + Email/Password (Supabase Auth) | Master prompt requirement |
| **AI** | **BYOK, client-side only** | User keys in browser; we never store keys |
| **AI providers** | Gemini, OpenAI, Claude, OpenRouter | Unified adapter interface |
| **Architecture** | **Lean JAMstack** | Client-side BYOK ⇒ minimal backend |
| **Backend (Node)** | Netlify Functions only (PDF trigger, payment webhooks) | Everything else is React + Supabase |
| **PDF — MVP** | Client-side (Paged.js) | Zero infra, good enough for naskah & most ebooks |
| **PDF — Pro** | Puppeteer microservice (Render/Railway) | Pixel-perfect A4/A5 premium export |
| **Default page size** | A4 (A5 optional) | Master prompt requirement |
| **Font pairing — Formal** | Merriweather + Source Serif Pro | Books / literature |
| **Font pairing — Modern** | Montserrat + Inter | Business |
| **Plans** | Free (3 generate/day) · Pro (unlimited + premium + branding removal) | Master prompt requirement |
| **Payments** | Stripe (global) + Midtrans/Xendit (Indonesia) | Local payment coverage |
| **Build order** | Foundation → Naskah → Ebook → Monetization → Scale | See roadmap |

## Naming conventions used everywhere

- DB tables: `snake_case`, plural (`documents`, `ebook_chapters`).
- React features: `features/<domain>` (`naskah`, `ebook`, `teleprompter`, `auth`, `billing`).
- AI adapter entry point: `lib/ai/generate()`.
- Page sizes referred to as `A4` / `A5`; naskah types include the literal **`Other`** custom option.
