# 05 — Folder Structure

Single repository (lean JAMstack). Vite + React + TypeScript frontend, thin Netlify Functions, and an
**optional** standalone PDF microservice (added in Phase 2).

```
naskah-ai/
├─ docs/                          # this blueprint
├─ public/                        # static assets, favicons, manifest
├─ src/
│  ├─ main.tsx                    # app entry
│  ├─ App.tsx                     # router + providers
│  ├─ routes/                     # route definitions (lazy-loaded)
│  │  ├─ index.tsx                # landing (public)
│  │  ├─ auth.tsx                 # login/signup/forgot/reset
│  │  └─ app/                     # protected app routes (dashboard shell)
│  │
│  ├─ features/                   # feature-based modules (each self-contained)
│  │  ├─ auth/                    # login, signup, oauth, reset, session
│  │  │  ├─ components/  hooks/  api.ts  index.ts
│  │  ├─ naskah/                  # naskah generator
│  │  │  ├─ components/ (TypePicker, NaskahForm, OutputTabs, ...)
│  │  │  ├─ hooks/ (useNaskahGenerate)
│  │  │  ├─ prompts/ (per-type prompt builders)
│  │  │  ├─ types.ts  api.ts  index.ts
│  │  ├─ ebook/                   # ebook 6-stage flow
│  │  │  ├─ components/ (EbookForm, OutlineEditor, StageProgress, Preview)
│  │  │  ├─ stages/ (stage1Outline, stage2Chapters, stage3Illustration, stage4Layout)
│  │  │  ├─ templates/ (cover.html.ts, toc.html.ts, chapter.html.ts, backcover.html.ts)
│  │  │  ├─ illustrations/ (sources.ts, selector.ts)
│  │  │  ├─ types.ts  api.ts  index.ts
│  │  ├─ teleprompter/            # player
│  │  │  ├─ components/ (Prompter, Controls, MirrorToggle)
│  │  │  ├─ hooks/ (usePrompterState, useAutoScroll, useWakeLock)
│  │  │  ├─ index.ts
│  │  ├─ templates/               # template library UI
│  │  ├─ history/                 # riwayat
│  │  ├─ profile/                 # profil + BYOK key setup
│  │  └─ billing/                 # subscription + checkout
│  │
│  ├─ lib/                        # shared, framework-agnostic
│  │  ├─ ai/                      # unified BYOK adapter
│  │  │  ├─ index.ts              # generate() entry
│  │  │  ├─ types.ts              # GenerateRequest/Response, ProviderConfig
│  │  │  ├─ keystore.ts           # client-side key storage (memory + optional encrypted localStorage)
│  │  │  └─ providers/
│  │  │     ├─ gemini.ts  openai.ts  claude.ts  openrouter.ts
│  │  ├─ pdf/                     # client-side PDF (Paged.js) + microservice client
│  │  │  ├─ client.ts             # Paged.js render
│  │  │  ├─ remote.ts             # call Puppeteer microservice (Pro)
│  │  │  └─ layout/ (a4.css.ts, a5.css.ts, fonts.ts)
│  │  ├─ export/                  # txt.ts, html.ts, docx.ts
│  │  ├─ supabase/                # client.ts, queries/ (documents, ebooks, quota, subs)
│  │  ├─ cloudinary/              # validate.ts
│  │  ├─ sanitize/                # html sanitizer for AI output
│  │  └─ utils/                   # formatting, hooks, constants
│  │
│  ├─ components/                 # shared UI (Button, Modal, Tabs, Toast, ...)
│  ├─ design/                     # tokens.css, theme.ts (light/dark), typography
│  ├─ store/                      # global state (Zustand): session, settings, generation
│  └─ types/                      # global TS types
│
├─ netlify/
│  └─ functions/                  # thin serverless layer (Node)
│     ├─ payment-webhook.ts       # Stripe/Midtrans/Xendit -> update subscriptions
│     ├─ render-pdf.ts            # optional: proxy/trigger PDF microservice
│     └─ no-key-generate.ts       # optional: operator-key proxy for credit mode
│
├─ services/
│  └─ pdf/                        # OPTIONAL standalone microservice (Phase 2)
│     ├─ src/server.ts            # Express + Puppeteer/Playwright
│     ├─ src/render.ts            # HTML -> A4/A5 PDF
│     ├─ Dockerfile
│     └─ package.json
│
├─ supabase/
│  ├─ migrations/                 # SQL migrations (schema + RLS + functions)
│  └─ seed/                       # seed templates
│
├─ tests/                        # unit/integration/e2e (see 18-testing-checklist)
├─ .env.example                  # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, etc.
├─ netlify.toml                  # build + functions + redirects + headers/CSP
├─ vite.config.ts
├─ tsconfig.json
├─ package.json
└─ README.md
```

## Conventions
- **Feature isolation:** a feature imports from `lib/` and `components/`, never from another feature's internals.
- **No secrets in repo:** only public `VITE_*` env vars (Supabase URL + anon key). AI keys never touch env.
- **Barrel `index.ts`** per feature exposes its public surface.
- **State:** Zustand for app/session/generation state; React Query (optional) for Supabase data fetching/caching.
- **Styling:** CSS variables (design tokens) + utility classes or CSS Modules; mobile-first.
- **The PDF microservice is optional** and only added when premium PDF (Phase 2) is built; MVP ships without `services/`.
