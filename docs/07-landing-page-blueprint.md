# 07 — Landing Page Blueprint

Goal: convert visitors → signups. Mobile-first, fast, benefit-led. Indonesian-first copy.

## 1. Page structure (top → bottom)

1. **Nav bar** — logo, links (Fitur, Harga, Template, Masuk), primary CTA **"Coba Gratis"**.
2. **Hero**
   - Headline: *"Buat Naskah & Ebook Profesional dengan AI — dalam Hitungan Menit."*
   - Subhead: pidato, kultum, script video, sampai ebook lengkap + teleprompter + export PDF.
   - Primary CTA: **Coba Gratis** · Secondary: **Lihat Demo**.
   - Visual: product mockup (generator + teleprompter on a phone).
   - Trust line: "Pakai API key kamu sendiri • Gratis 3 generate/hari".
3. **Logo/social proof strip** — "dipakai oleh creator, guru, ustadz, marketer".
4. **Problem → Solution** — blank page & jam berjam-jam → AI yang paham konteksmu.
5. **Feature blocks** (alternating image/text):
   - **Naskah AI** — 20+ jenis naskah + custom (`Other`), 5 variasi output.
   - **Teleprompter** — baca naskah langsung, kontrol kecepatan, mirror, fullscreen.
   - **Ebook AI** — dari outline sampai PDF print-ready (A4/A5), ilustrasi otomatis.
   - **Branding** — logo kamu di cover, header, footer, back cover.
   - **Export** — PDF, TXT, HTML, DOCX.
   - **BYOK** — Gemini, OpenAI, Claude, OpenRouter — privat & hemat.
6. **How it works** (3 steps): Pilih jenis → Isi form → Generate & export.
7. **Use-case grid** — creator, ustadz, guru/trainer, MC, marketer, perusahaan.
8. **Template showcase** — popular templates ("Teks Kultum", "Script YouTube", "Company Profile", "Ebook Bisnis").
9. **Pricing** — Free vs Pro table (see [02](02-brd.md)/[15](15-subscription-system.md)), monthly/annual toggle.
10. **Testimonials** (post-launch) — quotes + avatars.
11. **FAQ** — BYOK?, apakah aman?, format export?, batasan free?, refund?.
12. **Final CTA banner** — "Mulai buat naskah pertamamu hari ini." → Coba Gratis.
13. **Footer** — produk, perusahaan, legal (Privacy/Terms), sosial, bahasa switch.

## 2. Conversion principles
- CTA repeated ≥ 3× (hero, mid, final). Same label everywhere ("Coba Gratis").
- Above-the-fold value clear in < 5s.
- Reduce friction: signup with Google in one tap; explain BYOK reassuringly (no key? → credit mode).
- Show, don't tell: short looping demo of teleprompter + ebook PDF.

## 3. SEO
- Per-use-case landing pages (programmatic): `/teks-kultum`, `/script-youtube`, `/buat-ebook`, etc., each
  targeting a keyword and funneling to signup. (Scale phase — see [20](20-scaleup-roadmap.md).)
- Semantic HTML, meta tags, OpenGraph, sitemap, fast LCP (static Netlify).

## 4. Performance
- Static prerender, lazy images, system-font fallback, < 100KB critical CSS, Lighthouse ≥ 90 mobile.

## 5. Tech
- Same React app, public route `/`; or a separate ultra-light static page if needed. Tracks signup CTA clicks
  for funnel analytics.
