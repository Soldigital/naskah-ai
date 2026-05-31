# 00 — Product Audit (Pre-Development)

> The "FINAL TASK" from the master prompt: audit the product **before** development. Find feature gaps,
> bottlenecks, and the highest-leverage opportunities, then recommend the best path forward.

---

## 1. Executive summary

The concept is strong: a **mobile-first AI content studio** that uniquely combines *naskah* (script)
generation, a **teleprompter** (rare among AI writers), and **print-grade ebook PDF** output — all on a
**BYOK** model that drives AI cost to ~zero for the operator. The biggest risks are not the AI; they are
**print fidelity**, **illustration relevance**, and **conversion of free → paid** given that BYOK removes
the usual "we pay for your tokens" paywall lever.

**Verdict:** Build it. Lead with the Naskah + Teleprompter combo (fast, differentiated, cheap), then layer
the higher-effort ebook engine. Monetize on *output quality and convenience* (premium PDF, branding,
templates, automation), not on token access.

---

## 2. Strengths (keep & amplify)

- **BYOK = near-zero variable cost.** No per-user token bill ⇒ a generous free tier is sustainable and a
  growth engine.
- **Teleprompter is a wedge.** Few AI writers offer one. It connects directly to the ustadz / trainer / MC /
  YouTuber personas who *speak* their scripts. This is the viral demo.
- **Print-grade ebook output.** Pixel-perfect A4/A5 with real typography is genuinely hard and defensible.
- **Brand identity system.** Logo-on-everything (cover/header/footer/back cover) is a clear Pro upsell.
- **Broad use-case surface** with an `Other` escape hatch ⇒ wide TAM without over-scoping the UI.

---

## 3. Feature gaps & missing pieces (recommended additions)

| Gap | Why it matters | Recommendation |
|-----|----------------|----------------|
| **No "no-key" path** | BYOK blocks first-run users who don't have an API key | Offer a small free trial via an *operator* key (credit-limited) OR an optional **credit pack** (Pro) so non-technical users can pay-to-use |
| **No regenerate/section edit** | Users rarely accept first draft | Add per-section regenerate, tone tweak, "shorter/longer", inline edit before export |
| **No autosave / drafts** | Long ebook gen can be lost | Autosave to Supabase `history`; resume incomplete ebooks |
| **No streaming output** | Long generations feel frozen | Stream tokens (SSE) from provider to UI |
| **No content language control** | Indonesian + English audiences | Explicit language + dialect selector (already partly via "Gaya Bahasa") |
| **No plagiarism/AI-detection note** | Trust & schools | Add disclaimer + optional "humanize" pass |
| **No collaboration/share** | Viral + teams | Shareable read-only links (viral) + later team seats |
| **No template library at launch** | Cold-start blank page | Seed 20–30 curated prompt templates per category |
| **No usage analytics for user** | Retention | "You generated X this month" + streaks |
| **Illustration relevance is hard** | Ebook quality hinges on it | Keyword/semantic mapping + manual swap UI + curated fallback set |

---

## 4. Bottlenecks (technical & UX)

1. **PDF fidelity vs. infra cost.** Client-side PDF (Paged.js) is free but imperfect on complex ebooks;
   headless-Chrome is perfect but heavy. → **Hybrid**: client-side for MVP/naskah, Puppeteer microservice for
   Pro ebooks. (See [11](11-pdf-generation-architecture.md).)
2. **AI latency on long ebooks.** A full book = many sequential calls. → Parallelize chapters, stream,
   show staged progress, allow background generation + resume.
3. **Illustration relevance.** Open-source sets are limited/abstract. → Constrain to curated tagged sets,
   semantic match, always allow manual override.
4. **Mobile teleprompter UX.** Smooth scrolling + fullscreen + mirroring on mobile browsers is finicky. →
   `requestAnimationFrame` scroll, Wake Lock API, test on real devices.
5. **Client-side key exposure.** Keys in the browser can leak via XSS. → Strict CSP, sanitize all
   AI-generated HTML, memory-first storage, optional passphrase encryption. (See [17](17-security-checklist.md).)
6. **AI-generated HTML → XSS in ebook render.** The ebook is literally rendered HTML. → Sanitize before
   render; never `dangerouslySetInnerHTML` raw model output.
7. **DOCX export fidelity.** HTML→DOCX is lossy. → Use a structured builder (`docx` lib) from the document
   model, not an HTML scrape.

---

## 5. Monetization opportunities

- **Pro subscription** (core): unlimited generate, premium PDF (Puppeteer), branding removal, all export
  formats, priority templates. *(master prompt)*
- **Credit packs / no-key mode**: serve users without an API key via operator key, sold as credits — captures
  the large non-technical segment.
- **Templates marketplace**: curated + community premium templates (rev-share).
- **Team / org seats**: shared templates, brand kits, billing — higher ARPU.
- **Brand kit**: saved logos, colors, fonts reused across documents (Pro).
- **High-fidelity / large ebook exports**: gated premium PDF.
- **Automation add-on**: webhooks, scheduled/batch generation (n8n/Zapier/Make) for agencies.
- **White-label**: agencies rebrand exports — enterprise tier.

## 6. Viral potential

- **Shareable output links** with a subtle "Made with Naskah AI" badge on free exports (removable on Pro) —
  classic PLG loop.
- **Teleprompter demo clips**: creators record themselves using it → organic TikTok/Reels.
- **Free watermarked ebook export** → recipients see the brand.
- **Referral**: invite → both get bonus credits / Pro days.
- **Template virality**: "remix this template" links.

## 7. Automation potential

- Webhooks on generate-complete → push to Notion/Drive/email.
- Scheduled content (daily kultum, weekly newsletter) via cron + saved presets.
- Batch generate (CSV of topics → many drafts) for agencies.
- API access (later) for power users to script generation.

## 8. Database needs (summary → see [04](04-database-schema.md))

`profiles`, `documents` (naskah), `ebooks`, `ebook_chapters`, `templates`, `history`, `subscriptions`,
`usage_quota` (daily counter for Free), `api_key_meta` (provider preference only — **never the key**).
All owner-scoped via RLS. Quota enforced by a Postgres function.

## 9. AI needs (summary → see [09](09-api-documentation.md))

- **Unified adapter** over Gemini / OpenAI / Claude / OpenRouter with one `generate()` contract.
- **Prompt library** per naskah type and per ebook stage (versioned).
- **Multi-stage orchestration** for ebooks (outline → chapters → illustrations → layout).
- **Token budgeting / model selection** per task to control user cost & latency.
- **Streaming** for perceived speed.
- **Output validators** (JSON schema for outlines/TOC) so downstream rendering is reliable.

---

## 10. Prioritized recommendations

**Must do (MVP):**
1. Naskah generator (all types + `Other`) with the 5 output variants.
2. Teleprompter (the wedge) — full controls + export.
3. Client-side PDF + TXT export.
4. Supabase auth (Google + email) + history/autosave.
5. BYOK setup (client-side) + unified AI adapter + streaming.
6. Seed template library to kill the blank page.

**Should do (Phase 2–3):**
7. Ebook engine (6 stages) + illustration selection + premium Puppeteer PDF + HTML/DOCX.
8. Free/Pro quotas + payments + branding removal.
9. Shareable links + referral (viral loop).

**Could do (Scale):**
10. No-key credit mode, templates marketplace, teams, automation/webhooks, white-label, public API.

**Won't do (now):** native mobile apps, real-time multiplayer editing, self-hosted models.
