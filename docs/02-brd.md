# 02 — Business Requirement Document (BRD)

## 1. Business objective

Build a profitable, low-variable-cost SaaS by giving creators and professionals the fastest path from idea to
finished, branded content. Because AI is **BYOK**, gross margins are high and a generous free tier is
sustainable as a growth engine. Revenue comes from **convenience and output quality**, not token resale.

## 2. Target market

- **Primary (Indonesia first):** content creators, ustadz/da'i, teachers/trainers, MCs/speakers, small
  marketers and entrepreneurs.
- **Secondary:** agencies and SMBs needing branded, repeatable content; later, global English-speaking creators.
- **TAM driver:** the broad use-case list + `Other` keeps the addressable surface wide.

## 3. Value proposition

> "From idea to finished, branded script or ebook — written, rehearsed on a teleprompter, and export-ready —
> in minutes, using your own AI key."

Differentiators: **teleprompter**, **print-grade ebook PDF**, **brand system**, **BYOK privacy & cost**.

## 4. Pricing & packaging

| Plan | Price (indicative) | Limits | Features |
|------|--------------------|--------|----------|
| **Free** | Rp 0 | **3 generate/day** | Naskah + ebook (standard), teleprompter, TXT + standard PDF, watermark/badge on exports |
| **Pro** | ~Rp 79k–99k/mo (or ~$6–9) | **Unlimited generate** | Premium PDF (Puppeteer), premium ebook, **branding removal**, all export formats, full templates, priority |
| **Credit pack (add-on)** | pay-as-you-go | N generations | **No-key mode** (operator key) for users without an API key |
| **Team / Enterprise** (later) | custom | seats | Shared brand kits & templates, white-label, automation |

Annual discount (~2 months free). Local payment rails for Indonesia (Midtrans/Xendit) + Stripe globally.

## 5. Revenue model

- Recurring Pro subscriptions (core MRR).
- Credit packs (captures non-technical, no-key users).
- Templates marketplace rev-share (scale).
- Team/enterprise + white-label (scale, high ARPU).

## 6. Cost structure (low by design)

- **AI tokens:** ~Rp 0 (BYOK). Only operator-key/no-key mode incurs token cost — fully covered by credit price.
- **Infra:** Netlify (frontend + functions), Supabase (DB/Auth/Storage) — both have free/low tiers; PDF
  microservice (Render/Railway) small instance, only for Pro premium PDF.
- **Payments:** Stripe/Midtrans fees.
- **Main cost:** development + support + illustration/template curation.

## 7. Go-to-market

1. **Wedge:** teleprompter demo clips by creators (organic TikTok/Reels/Shorts).
2. **PLG loop:** free tier + shareable links with "Made with Naskah AI" badge + referral bonuses.
3. **Niche communities:** ustadz/da'i groups, teacher communities, MC/creator communities (Indonesia).
4. **Content/SEO:** templates and how-to pages per use case ("teks kultum", "script YouTube", etc.).
5. **Partnerships:** training institutions, mosques/schools, creator agencies.

## 8. KPIs & targets (first 6 months, indicative)

| Metric | Target |
|--------|--------|
| Activation (signup → first generate) | ≥ 60% |
| W1 retention | ≥ 30% |
| Free → Pro conversion | 2–4% |
| Generations / active user / week | ≥ 3 |
| Export rate (generate → export) | ≥ 50% |
| Teleprompter usage (naskah users) | ≥ 25% |
| Share-link creation rate | ≥ 10% |

## 9. Risks & mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| BYOK friction (no key) blocks signups | High | No-key credit mode + clear onboarding + free trial via operator key |
| Low free→paid (BYOK removes token paywall) | High | Monetize quality/convenience: premium PDF, branding, templates, automation |
| PDF/print fidelity complaints | Med | Hybrid PDF (Paged.js → Puppeteer), visual-regression tests |
| Illustration relevance poor | Med | Curated tagged sets + manual swap |
| AI provider/API changes | Med | Adapter abstraction; multi-provider |
| Client-side key leakage (XSS) | High | Strict CSP, sanitize AI HTML, memory-first storage |
| Content misuse / harmful output | Med | Provider safety + usage policy + disclaimers |
| Competition (general AI writers) | Med | Lean on teleprompter + ebook print quality + brand system |

## 10. Compliance & legal

- Privacy policy (we don't store AI keys; what we store = profiles, documents, history).
- Terms of service + acceptable-use.
- Illustration/font licenses (open-source/commercial-OK only; track in [12](12-ebook-rendering-architecture.md)).
- Payment & tax compliance (Indonesia PPN, Stripe tax).
