import { markdownToHtml } from '@/lib/markdown';
import type { FontPairing } from '@/lib/export/pdf';
import type { GeneratedEbook } from './types';

const FONTS: Record<FontPairing, { heading: string; body: string }> = {
  formal: { heading: "'Merriweather', serif", body: "'Source Serif 4', serif" },
  modern: { heading: "'Montserrat', sans-serif", body: "'Inter', sans-serif" },
};

// Per-size layout spec (from docs/11-pdf-generation-architecture.md)
const SIZES = {
  A4: { margin: '2.5cm 2.5cm 2.5cm 3cm', cover: '36pt', h1: '22pt', h2: '16pt', body: '12pt' },
  A5: { margin: '2cm 2cm 2cm 2.5cm', cover: '28pt', h1: '19pt', h2: '15pt', body: '11pt' },
};

function esc(s: string): string {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Build a complete, self-contained ebook HTML document (used for preview, print-PDF, and HTML export). */
export function buildEbookHtml(ebook: GeneratedEbook, opts: { branded: boolean }): string {
  const i = ebook.input;
  const f = FONTS[i.pairing];
  const s = SIZES[i.pageSize];
  const logo = i.logoUrl ? `<img class="logo" src="${esc(i.logoUrl)}" alt="logo"/>` : '';

  const toc = ebook.chapters
    .map((c, idx) => `<li><span class="toc-num">${idx + 1}</span> ${esc(c.title)}</li>`)
    .join('');

  const chapters = ebook.chapters
    .map((c, idx) => {
      const opener = c.image
        ? `<figure class="fig"><div class="chapter-banner" style="background-image:url('${esc(c.image)}')"></div><figcaption class="figcap">${esc(c.title)}</figcaption></figure>`
        : `<div class="chapter-icon">${esc(c.icon || '📖')}</div>`;
      return `
      <section class="chapter">
        <div class="chapter-head">
          ${opener}
          <div class="chapter-num">BAB ${idx + 1}</div>
          <h1>${esc(c.title)}</h1>
        </div>
        <div class="body">${markdownToHtml(c.body)}</div>
      </section>`;
    })
    .join('');

  const badge = opts.branded
    ? `<div class="made">Dibuat dengan Naskah AI &amp; Ebook Generator</div>`
    : '';

  return `<!doctype html><html lang="id"><head><meta charset="utf-8">
<title>${esc(ebook.title)}</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Montserrat:wght@600;700;800&family=Merriweather:wght@400;700&family=Source+Serif+4:wght@400;600&display=swap" rel="stylesheet">
<style>
  @page { size: ${i.pageSize}; margin: ${s.margin}; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: ${f.body}; font-size: ${s.body}; line-height: 1.72; color: #1a1a1a; text-align: justify;
    -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  p { orphans: 2; widows: 2; }
  h1, h2, h3 { font-family: ${f.heading}; line-height: 1.25; text-align: left; break-after: avoid; }
  .page { break-after: page; }
  .center { text-align: center; }

  /* Figures */
  .fig { margin: 0 0 18px; break-inside: avoid; page-break-inside: avoid; }
  .figcap { text-align: center; font-size: 9pt; color: #888; font-style: italic; margin-top: 6px; }

  /* Cover */
  .cover { display: flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 86vh; text-align: center; gap: 14px; }
  .cover .logo { max-height: 2cm; margin-bottom: 8px; }
  .cover h1 { font-family: ${f.heading}; font-size: ${s.cover}; margin: 0; }
  .cover .tagline { font-size: 13pt; color: #555; font-style: italic; }
  .cover .author { margin-top: 24px; font-size: 12pt; color: #333; }
  .cover .rule { width: 60px; height: 3px; background: #4f46e5; border-radius: 2px; }
  .cover-hero { width: 100%; height: 9.5cm; border-radius: 14px; background-size: cover;
    background-position: center; margin-bottom: 16px; box-shadow: 0 12px 32px rgba(15,23,42,.18);
    border: 1px solid rgba(15,23,42,.06); }

  /* Section headings */
  .section-title { font-family: ${f.heading}; font-size: ${s.h1}; margin: 0 0 14px; }

  /* TOC */
  .toc ol, .toc ul { list-style: none; padding: 0; }
  .toc li { display: flex; gap: 10px; align-items: baseline; padding: 7px 0; border-bottom: 1px dashed #ddd; }
  .toc-num { display: inline-grid; place-items: center; min-width: 26px; height: 26px;
    background: #eef2ff; color: #4f46e5; border-radius: 6px; font-weight: 700; font-size: 11pt; }

  /* Chapters */
  .chapter { break-before: page; }
  .chapter-head { text-align: center; margin: 0 0 28px; break-inside: avoid; page-break-inside: avoid; }
  .chapter-icon { font-size: 44pt; line-height: 1; margin-bottom: 6px; }
  .chapter-banner { width: 100%; height: 6cm; border-radius: 14px; background-size: cover;
    background-position: center; box-shadow: 0 10px 28px rgba(15,23,42,.16); border: 1px solid rgba(15,23,42,.06); }
  .chapter-num { letter-spacing: .14em; font-size: 10pt; color: #4f46e5; font-weight: 700; margin: 14px 0 2px; text-transform: uppercase; }
  .chapter h1 { font-size: ${s.h1}; margin: 4px 0 0; text-align: center; }
  .body { margin-top: 6px; }
  .body h2 { font-size: ${s.h2}; margin: 18pt 0 7pt; }
  .body h3 { margin: 14pt 0 6pt; }
  .body p { margin: 0 0 11pt; }
  .body img { max-width: 100%; height: auto; border-radius: 10px; margin: 10px 0; display: block; }
  .body ul, .body ol { margin: 0 0 11pt 20pt; text-align: left; }
  .body li { margin: 0 0 4pt; }

  .made { margin-top: 28px; font-size: 9pt; color: #999; }
  .back { break-before: page; min-height: 80vh; display: flex; flex-direction: column;
    align-items: center; justify-content: center; text-align: center; gap: 10px; }
</style></head>
<body>

  <!-- Cover -->
  <section class="cover page">
    ${logo}
    ${ebook.coverImage ? `<div class="cover-hero" style="background-image:url('${esc(ebook.coverImage)}')"></div>` : ''}
    <div class="rule"></div>
    <h1>${esc(ebook.title)}</h1>
    ${i.tagline ? `<div class="tagline">${esc(i.tagline)}</div>` : ''}
    ${i.author ? `<div class="author">oleh ${esc(i.author)}</div>` : ''}
  </section>

  <!-- TOC -->
  <section class="toc page">
    <h2 class="section-title">Daftar Isi</h2>
    <ol>${toc}</ol>
  </section>

  <!-- Pendahuluan -->
  <section class="page">
    <h2 class="section-title">Pendahuluan</h2>
    <div class="body">${markdownToHtml(ebook.intro || ebook.premise || '')}</div>
  </section>

  <!-- Chapters -->
  ${chapters}

  <!-- Penutup -->
  <section class="chapter">
    <div class="chapter-head"><div class="chapter-icon">✅</div><h1>Penutup</h1></div>
    <div class="body">${markdownToHtml(ebook.closing || '')}</div>
  </section>

  <!-- About author -->
  <section class="page" style="break-before:page">
    <h2 class="section-title">Tentang Penulis</h2>
    <div class="body">
      <p><strong>${esc(i.author || 'Penulis')}</strong>${i.tagline ? ` — ${esc(i.tagline)}` : ''}.</p>
      <p>Ebook ini disusun untuk ${esc(i.targetReader || 'para pembaca')} dengan tujuan membahas ${esc(i.topic)}.</p>
    </div>
  </section>

  <!-- Back cover -->
  <section class="back">
    ${logo}
    <h2 style="font-family:${f.heading}">${esc(ebook.title)}</h2>
    ${i.tagline ? `<p class="tagline">${esc(i.tagline)}</p>` : ''}
    ${badge}
  </section>

</body></html>`;
}
