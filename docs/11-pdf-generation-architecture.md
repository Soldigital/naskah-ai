# 11 — PDF Generation Architecture

The pipeline is always: **structured content → branded HTML (print CSS) → PDF**. The only question is
*where the HTML→PDF render runs*. Two options compared, with a recommendation.

## 1. Options compared

### Option A — Client-side render (browser)
Libraries: **Paged.js** (best — real CSS Paged Media, page breaks, running headers/footers), or
`html2pdf.js`/`jsPDF` (simpler, weaker), or native `window.print()` → "Save as PDF".

| Pros | Cons |
|------|------|
| Zero backend / zero infra cost | Fidelity varies by browser |
| Aligns with client-side BYOK (everything in browser) | Heavy ebooks can be slow / memory-bound on mobile |
| Instant, private (no upload) | Running headers/footers & exact page breaks need Paged.js care |
| Works offline | Font embedding must be handled (web fonts) |

### Option B — Dedicated Puppeteer/Playwright microservice
A small Node service (`services/pdf`) running headless Chromium on Render/Railway/Fly; called via Netlify
function `render-pdf`.

| Pros | Cons |
|------|------|
| **Pixel-perfect**, consistent A4/A5 | Extra infra + cost (small instance) |
| Handles large ebooks reliably | Cold starts; needs scaling |
| True print headers/footers/margins, page numbers | HTML must be sent to server (privacy/size) |
| Server-side font control | More ops/security surface |

### (Reference) Option C — Supabase Edge Functions + external browserless API
Consolidates on Supabase but adds a third-party PDF API dependency. Documented for completeness; not recommended as primary.

## 2. Recommendation

> **Hybrid:** ship **Option A (Paged.js)** for the MVP — free, private, good enough for naskah and most
> ebooks. Add **Option B (Puppeteer microservice)** in **Phase 2** as the **Pro "Premium PDF"** path for
> pixel-perfect, large, print-shop-grade exports. Same HTML/CSS feeds both, so there is no rework — only the
> renderer swaps.

Selection logic:
```
if (user.isPro && premiumPdfRequested) -> POST /render-pdf (microservice)
else                                   -> Paged.js in browser
```

## 3. Shared print layout system

One set of print CSS, parameterized by page size + font pairing, reused by both renderers and the live preview.

### A4 specification (default)
- Size: **21 cm × 29.7 cm** (2480 × 3508 px @ 300 DPI).
- Margins: Top **2.5 cm**, Bottom **2.5 cm**, Inside **3 cm**, Outside **2.5 cm**.
- Typography (pt): Cover Title **32–40**, H1 **20–24**, H2 **16–18**, Body **11–12**, Caption **9–10**.
- Spacing: line-height **1.5**, paragraph spacing **8–12 pt**, alignment **justify**.

### A5 specification (optional)
- Size: **14.8 cm × 21 cm** (1748 × 2480 px @ 300 DPI).
- Margins: Top **2 cm**, Bottom **2 cm**, Inside **2.5 cm**, Outside **2 cm**.
- Typography (pt): Cover Title **24–32**, H1 **18–20**, H2 **14–16**, Body **10–11**, Caption **8–9**.
- Spacing: line-height **1.5**, paragraph spacing **6–10 pt**, alignment **justify**.

### Font pairings
- **Formal / Buku / Sastra:** Heading **Merriweather**, Body **Source Serif Pro**.
- **Modern / Bisnis:** Heading **Montserrat**, Body **Inter**.

### Print CSS (Paged.js / @page) sketch
```css
@page {
  size: A4;                      /* or A5 */
  margin: 2.5cm 2.5cm 2.5cm 3cm; /* top right bottom left; inside=left for recto */
  @bottom-center { content: counter(page); font-size: 9pt; color: #64748b; }
  @top-center  { content: element(runningHeader); }
}
@page :left  { margin: 2.5cm 3cm 2.5cm 2.5cm; }   /* mirror inside/outside */
@page :right { margin: 2.5cm 2.5cm 2.5cm 3cm; }

:root[data-pairing="formal"] { --h: 'Merriweather', serif; --b: 'Source Serif Pro', serif; }
:root[data-pairing="modern"] { --h: 'Montserrat', sans-serif; --b: 'Inter', sans-serif; }

body { font-family: var(--b); font-size: 11pt; line-height: 1.5; text-align: justify; }
h1 { font-family: var(--h); font-size: 22pt; break-after: avoid; }
h2 { font-family: var(--h); font-size: 17pt; break-after: avoid; }
p  { margin: 0 0 10pt; }
.cover-title { font-family: var(--h); font-size: 36pt; }
.chapter { break-before: page; }
figure { break-inside: avoid; }
img.logo-header { position: running(runningHeader); height: 1cm; }
```

## 4. Branding placement
Logo (validated, see [14](14-cloudinary-integration.md)) on cover, running header, footer, and back cover.
On Free plan a subtle "Made with Naskah AI" footer badge is added; removed on Pro.

## 5. Fonts
Self-host the four fonts (woff2) for deterministic embedding; preload in both browser preview and the
microservice's Chromium so client and server output match.

## 6. Naskah PDF
Naskah uses a lighter single-column layout (no cover/TOC), same typography tokens, A4 default — always
client-side (Option A) since it's small.

## 7. Performance & safety
- Stream/large ebooks: render server-side (Option B) above a page threshold.
- Sanitize AI HTML before render (XSS — see [17](17-security-checklist.md)).
- Cache rendered Pro PDFs in Supabase Storage (signed URL) to avoid re-render.
