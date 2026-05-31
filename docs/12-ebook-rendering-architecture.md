# 12 — Ebook Rendering Architecture

How a form turns into a finished, branded, print-ready ebook through 6 stages.

## 1. Six-stage flow

```mermaid
flowchart LR
  F[Form input] --> S1[1. Title+Premise+Outline+TOC]
  S1 --> R{User edits outline?}
  R --> S2[2. Generate all chapters]
  S2 --> S3[3. Select illustrations]
  S3 --> S4[4. Build HTML layout + branding]
  S4 --> S5[5. Render HTML -> PDF]
  S5 --> S6[6. Download PDF/HTML/DOCX]
```

Each stage persists to Supabase (`ebooks.stage`, `ebooks.status`, `ebook_chapters`) so a run is **resumable**.

### Stage 1 — Structure
- Input: Judul, Topik, Target Pembaca, Jumlah Halaman, Jumlah Bab, Tone.
- AI returns **JSON** (validated): `{ title, premise, outline[], toc[{chapter, subchapters[]}] }`.
- User can edit/reorder before continuing (OutlineEditor).

### Stage 2 — Content
- For each chapter (parallelized with concurrency limit), AI writes body + sub-chapters, guided by outline,
  tone, target reader, and target length (derived from Jumlah Halaman / Jumlah Bab).
- Streamed; autosave per chapter to `ebook_chapters`.

### Stage 3 — Illustrations
- For each chapter, derive keywords from its content → match an illustration from prioritized open-source
  sources. Store `{source, url, alt, license}` on the chapter. User can swap manually.

### Stage 4 — Layout
- Compose sanitized **HTML** from templates: Cover → About/Front matter → Daftar Isi (TOC) → Chapters
  (with sub-chapters + illustrations) → Penutup → About Author → Back Cover. Apply print CSS
  (A4/A5 + font pairing) and branding (logo placement). Store `ebooks.html`.

### Stage 5 — Render
- Client-side Paged.js (default) or Pro Puppeteer microservice → PDF. See [11](11-pdf-generation-architecture.md).

### Stage 6 — Deliver
- Download **PDF**; also export **HTML** and **DOCX** (DOCX built from the document model, not HTML scrape).

## 2. Output structure (master prompt)
Cover · Pendahuluan · Daftar Isi · Bab · Sub-Bab · Penutup · About Author · Back Cover.

## 3. Illustration sourcing

Priority order (master prompt):
1. **unDraw** — flat vector scenes (recolorable to brand). 
2. **illlustrations.co** — open-source illustrations.
3. **Open Doodles** — hand-drawn style.
4. **Devicon** — tech/brand icons.
5. **Iconoir** — clean icon set.
6. **Font Awesome** — icons (free set).
7. **Pexels** — photos (Pexels License).

**Selection strategy**
- Extract 2–4 keywords per chapter (from title + key sentences).
- Map keywords → tagged catalog per source; pick best match honoring the priority order.
- Prefer **vector** (unDraw/Open Doodles/Iconoir) for cohesive book feel; recolor unDraw to brand primary.
- Always provide a **manual swap** UI + a curated neutral fallback set when no good match.

**Licensing (track per asset)**

| Source | License | Attribution | Commercial |
|--------|---------|-------------|------------|
| unDraw | MIT-like open | not required | ✅ |
| illlustrations.co | MIT/CC0-ish | check per pack | ✅ |
| Open Doodles | CC0 | not required | ✅ |
| Devicon | MIT/various (per icon) | check | ✅ |
| Iconoir | MIT | not required | ✅ |
| Font Awesome | Free icons CC BY 4.0 | attribution for Free tier | ✅ |
| Pexels | Pexels License | not required | ✅ (some limits) |

> Store `license` + `source` with each chapter illustration so attributions can be auto-generated where required.

## 4. HTML template system (`features/ebook/templates`)
- `cover.html.ts` — title, tagline, author, logo, background.
- `toc.html.ts` — generated from `toc` with page refs (Paged.js fills page numbers).
- `chapter.html.ts` — H1 chapter, sub-chapter H2s, body paragraphs, figure + caption.
- `frontmatter.html.ts` — pendahuluan. `closing.html.ts` — penutup.
- `about-author.html.ts` — author bio. `backcover.html.ts` — blurb + logo.
- All templates output **sanitized** HTML; model text is escaped/sanitized before injection.

## 5. Reliability
- Concurrency-limited chapter generation; retry per chapter on failure (don't fail whole book).
- JSON-schema validation on Stage 1 output; re-prompt on invalid.
- Resume: on reopen, continue from `ebooks.stage`.
- Long runs can proceed while user navigates (background generation + toast on completion).

## 6. Export formats
- **PDF** — Paged.js / microservice (A4/A5).
- **HTML** — the composed, self-contained HTML (inlined CSS + fonts).
- **DOCX** — built with a `docx` builder from `{title, chapters[], illustrations}` model for fidelity.
