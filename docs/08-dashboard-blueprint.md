# 08 — Dashboard Blueprint

The authenticated app shell + all 8 menu screens. Mobile = bottom tabs + "More"; desktop = left sidebar.

## App shell
- **Top bar:** logo, current plan badge (Free/Pro), quota meter (Free), avatar menu (Profil, Subscription, Logout).
- **Nav (8 items):** Dashboard · Naskah AI · Ebook AI · Teleprompter · Template · Riwayat · Profil · Subscription.
- **Global:** toast host, command/search (later), theme toggle.

---

## 1. Dashboard (home)
- Greeting + quick stats: generations today (vs quota), total naskah, total ebooks.
- **Quick actions:** "Naskah Baru", "Ebook Baru", "Buka Teleprompter".
- **Continue working:** recent drafts (resume incomplete ebooks).
- **Suggested templates** + tips.
- Upsell card if Free + near quota.

## 2. Naskah AI
- **Step 1 — Type:** chip grid of all naskah types + **Other** (free text).
- **Step 2 — Form:** Judul, Topik, Target Audience, Durasi, Gaya Bahasa, Tujuan, CTA, Logo URL (collapsible advanced).
- **Generate** button (disabled until valid; shows quota state).
- **Step 3 — Output:** tabs (Lengkap / Outline / Highlight / Ringkas / Panjang); per-tab actions: Copy, Edit, Regenerate, **Send to Teleprompter**, Export (PDF/TXT).
- Autosaves to Riwayat.

## 3. Ebook AI
- **Form:** Judul Ebook, Topik, Target Pembaca, Jumlah Halaman, Jumlah Bab, Tone, Logo URL, Penulis, Tagline; page size (A4/A5), font pairing (Formal/Modern).
- **Stage progress** panel (6 stages) with live status.
- **Outline editor** after Stage 1 (reorder/edit chapters before generating content).
- **Preview** pane (live HTML preview of cover/TOC/chapters/back cover).
- **Export:** PDF (A4/A5), HTML, DOCX. Pro → premium PDF.

## 4. Teleprompter
- Source: load from a naskah output, from Riwayat, or paste text.
- Full-screen player; controls: Play, Pause, Restart, Speed, Text Size, Fullscreen, Mirror H, Mirror V, Dark/Light.
- Export PDF/TXT. See [13](13-teleprompter-architecture.md).

## 5. Template
- Browse by category (naskah types + ebook); system + (later) user/community templates.
- Premium badge on Pro-only templates.
- "Use template" → prefilled generator form.

## 6. Riwayat (history)
- List all generations (naskah + ebook), filter by kind/type/date, search.
- Row actions: open, duplicate, export, send to teleprompter, delete.
- Resume incomplete ebooks.

## 7. Profil
- Account: name, email, avatar.
- **BYOK keys:** add/test/remove keys per provider (Gemini/OpenAI/Claude/OpenRouter), set default; security note ("stored only on this device").
- Brand defaults: default logo URL, default font pairing.
- Preferences: theme, language.

## 8. Subscription
- Current plan + usage; Free vs Pro comparison.
- Upgrade to Pro (monthly/annual) via Stripe/Midtrans/Xendit.
- Credit packs (no-key mode).
- Billing history, manage/cancel. See [15](15-subscription-system.md).

---

## Cross-cutting UX
- **Quota gate** intercepts generate when Free limit hit → upsell sheet.
- **No-key gate** intercepts generate when no BYOK key set → onboarding/credit prompt.
- Every generator → autosave + toast + "view in Riwayat".
