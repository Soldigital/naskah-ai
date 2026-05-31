# 20 — Scale-Up Roadmap

Post-MVP growth: expand monetization, automation, virality, and reach — without breaking the lean
architecture.

## 1. Monetization expansion
- **No-key / credit mode** — operator-key generation for non-technical users (biggest TAM unlock). Needs the
  `no-key-generate` function + credit accounting ([09](09-api-documentation.md), [15](15-subscription-system.md)).
- **Templates marketplace** — curated + community premium templates, rev-share.
- **Team / org seats** — shared brand kits, templates, central billing; higher ARPU.
- **White-label** — agencies rebrand exports (remove all our branding) — enterprise tier.
- **Brand kits** — saved logos/colors/fonts reused across documents.

## 2. Automation
- **Webhooks** on generate/export complete → push to Notion/Drive/email/Sheets.
- **Scheduled content** — daily kultum, weekly newsletter, recurring presets (cron).
- **Batch generation** — CSV of topics → many drafts (agencies).
- **Public API** — programmatic generation for power users (rate-limited, keyed).
- Integrations: Zapier / Make / n8n connectors.

## 3. Virality & growth
- Shareable output links + remixable templates; referral rewards (credits/Pro days).
- Programmatic **SEO use-case pages** (`/teks-kultum`, `/script-youtube`, `/buat-ebook`, …).
- Teleprompter demo content engine (creators share clips).
- Embeddable "Made with Naskah AI" exports as a passive channel.

## 4. Product depth
- **More export formats / sizes** — EPUB, more trim sizes, slide decks.
- **Voice / TTS** — read naskah aloud; auto-caption for video scripts.
- **Humanize / tone passes**, plagiarism/AI-detection helpers.
- **Collaboration** — comments, shared workspaces (teams).
- **Multi-language** content + UI i18n expansion beyond Indonesian/English.
- **Asset library** — user-uploaded illustrations/photos; AI image generation (BYOK image models).

## 5. AI & cost optimization
- Model routing per task (cheap model for outlines, stronger for prose).
- Prompt caching / reuse; token budgeting; structured-output validators everywhere.
- Quality evals on prompt-library versions (regression on output quality).

## 6. Reliability & scale
- Move heavy ebook generation to a **queue/background worker** (resumable jobs) as volume grows.
- Scale the PDF microservice (autoscale, warm pool) or add a managed PDF API fallback.
- Caching layer for templates/illustration catalog; CDN for assets.
- Observability: dashboards on activation, conversion, generation success rate, PDF render latency.

## 7. Platform & ecosystem
- Native mobile wrappers (Capacitor) for app-store presence + better teleprompter (orientation/wake lock).
- Partner program (training institutions, creator agencies).
- Affiliate program.

## 8. Sequencing principle
Add scale features **only after** the metric they serve is proven in MVP (e.g. build marketplace after
template usage is high; build teams after inbound from agencies). Keep the JAMstack core; introduce a worker
queue only when ebook volume demands it.

## 9. Long-term vision
A complete **AI content + delivery studio**: generate → brand → rehearse (teleprompter) → publish/export →
automate — the default tool for Indonesian (then global) creators, educators, and SMBs.
