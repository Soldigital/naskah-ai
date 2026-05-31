# 01 — Product Requirement Document (PRD)

## 1. Vision

A **mobile-first AI content studio** that lets anyone produce professional *naskah* (scripts) and *ebooks*
in minutes — write, rehearse on a built-in **teleprompter**, brand it, and export print-grade PDF/TXT/HTML/DOCX.
Powered by the user's own AI key (BYOK), so it is fast, private, and cheap to operate.

## 2. Goals & non-goals

**Goals**
- One place to go from idea → finished, branded, exportable content.
- Best-in-class teleprompter + print-grade ebook PDF.
- Works great on a phone.
- Sustainable on a generous free tier (BYOK).

**Non-goals (now):** native apps, real-time collaboration, hosting user media at scale, self-hosted LLMs.

## 3. Personas

| Persona | Need | Killer feature |
|---------|------|----------------|
| **Creator / YouTuber / TikToker** | Fast video scripts, hooks | Naskah + Teleprompter |
| **Guru / Trainer** | Training modules, materi | Ebook + naskah |
| **Ustadz / Da'i** | Kultum, ceramah, khutbah | Naskah + Teleprompter |
| **MC / Speaker** | Scripts to read live | Teleprompter |
| **Marketer** | Copywriting, sales scripts, ads | Naskah (copy types) |
| **Entrepreneur** | Company profile, proposal, pitch | Naskah + branded PDF |
| **Company / Agency** | Branded, repeatable output | Brand system + (later) teams |

## 4. Feature scope (MoSCoW)

**Must have (MVP)**
- AI Naskah Generator: all listed types + **`Other`** custom.
- Input form: Judul, Topik, Target Audience, Durasi, Gaya Bahasa, Tujuan, CTA, Logo URL.
- Outputs: Naskah Lengkap, Outline, Highlight Point, Versi Ringkas, Versi Panjang.
- Teleprompter with full controls + export PDF/TXT.
- Auth: Google + Email/Password + Forgot Password.
- BYOK setup (client-side) for Gemini/OpenAI/Claude/OpenRouter.
- History (riwayat) + autosave.
- Export: PDF, TXT (naskah).

**Should have**
- AI Ebook Generator (6-stage flow) + outputs (cover, pendahuluan, daftar isi, bab, sub-bab, penutup, about author, back cover).
- Ebook input form: Judul, Topik, Target Pembaca, Jumlah Halaman, Jumlah Bab, Tone, Logo URL, Penulis, Tagline.
- AI illustration integration (open-source sources).
- Brand identity (logo on cover/header/footer/back cover).
- Cloudinary logo URL validation.
- Export: PDF (A4/A5), HTML, DOCX (ebook).
- Subscription: Free (3/day) vs Pro (unlimited + premium + branding removal).
- Templates library.

**Could have**
- Shareable links, referral, regenerate-section, streaming, credit/no-key mode, automation/webhooks.

**Won't have (now)**
- Native apps, multiplayer, public API (post-scale).

## 5. Detailed requirements

### 5.1 Naskah Generator

**Type selector** (single choice): Pidato, Sambutan, Kultum, Ceramah, Khutbah, Script MC, Seminar,
Webinar, Podcast, YouTube, TikTok, Instagram Reels, YouTube Shorts, Copywriting, Sales Script,
Company Profile, Press Release, Artikel, Blog, Storytelling, **Other** (free-text type).

**Input form fields**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Judul | text | yes | |
| Topik | textarea | yes | |
| Target Audience | text | yes | |
| Durasi | text/select | yes | drives length (e.g. 3/5/10 min) |
| Gaya Bahasa | select+custom | yes | formal, santai, persuasif, inspiratif, religius, humoris, Other |
| Tujuan | text | no | |
| CTA | text | no | |
| Logo URL | url | no | validated (see [14](14-cloudinary-integration.md)) |

**Outputs** (tabs): **Naskah Lengkap**, **Outline**, **Highlight Point**, **Versi Ringkas**, **Versi Panjang**.
Each independently copyable, sendable to teleprompter, and exportable (PDF/TXT).

**Acceptance criteria**
- Selecting a type + filling required fields enables Generate.
- Generation streams progress and never silently fails (errors shown with retry).
- All 5 output variants are produced from one generation (or on-demand per tab).
- "Send to Teleprompter" loads the selected variant.
- Output is saved to history automatically.

### 5.2 Teleprompter
See [13](13-teleprompter-architecture.md). Controls: Play, Pause, Restart, Speed, Text Size, Fullscreen,
Mirror H, Mirror V, Dark/Light. Export PDF/TXT.

### 5.3 Ebook Generator

**Input form**: Judul Ebook, Topik, Target Pembaca, Jumlah Halaman, Jumlah Bab, Tone, Logo URL, Penulis, Tagline.

**Output structure**: Cover, Pendahuluan, Daftar Isi, Bab, Sub-Bab, Penutup, About Author, Back Cover.

**6-stage flow** (see [12](12-ebook-rendering-architecture.md)):
1. AI: Judul, Premis, Outline, Daftar Isi.
2. AI: full chapter content.
3. AI: select illustrations.
4. AI: professional HTML layout.
5. Render HTML → PDF.
6. PDF ready to download.

**Page format**: default **A4**, optional **A5** (specs in [11](11-pdf-generation-architecture.md)).

**Acceptance criteria**
- User can review/edit outline before chapter generation.
- Progress shown per stage; long runs resumable.
- Logo appears on cover/header/footer/back cover when a valid URL is given.
- Export PDF (A4/A5), HTML, DOCX.

### 5.4 Branding
Logo URL (Cloudinary or direct PNG/JPG/JPEG/WEBP), validated before use; auto-placed on cover/header/footer/back cover.
Branding removable on Pro; free exports carry a subtle badge.

### 5.5 BYOK
User enters their own key per provider (Gemini/OpenAI/Claude/OpenRouter), stored **client-side only**.
Unified `generate()` adapter. See [09](09-api-documentation.md) & [17](17-security-checklist.md).

### 5.6 Auth
Google OAuth + Email/Password + Email verification + Forgot/Reset password (Supabase Auth). See [10](10-authentication-flow.md).

### 5.7 Dashboard
Menu: Dashboard, Naskah AI, Ebook AI, Teleprompter, Template, Riwayat, Profil, Subscription. See [08](08-dashboard-blueprint.md).

### 5.8 Subscription
Free: 3 generate/day. Pro: unlimited + premium PDF + premium ebook + branding removal. See [15](15-subscription-system.md).

## 6. Success metrics
Activation (first generate), W1 retention, free→Pro conversion, generations/user/week, export rate,
teleprompter usage rate, share-link rate. Targets in [02-brd.md](02-brd.md).
