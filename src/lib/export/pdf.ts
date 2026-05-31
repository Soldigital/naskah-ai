import { markdownToHtml } from '../markdown';
import { sanitizeFilename } from './txt';

export type FontPairing = 'formal' | 'modern';

const FONTS: Record<FontPairing, { heading: string; body: string }> = {
  formal: { heading: "'Merriweather', serif", body: "'Source Serif 4', serif" },
  modern: { heading: "'Montserrat', sans-serif", body: "'Inter', sans-serif" },
};

interface PdfOptions {
  title: string;
  markdown: string;
  logoUrl?: string;
  pairing?: FontPairing;
  author?: string;
  branded?: boolean; // free plan adds a footer badge
}

/**
 * MVP client-side PDF: open a print window with A4 print CSS and trigger the
 * browser's "Save as PDF". A Paged.js / Puppeteer path is documented in
 * docs/11-pdf-generation-architecture.md for higher fidelity (Pro).
 */
export function printToPdf(opts: PdfOptions): void {
  const pairing = FONTS[opts.pairing || 'formal'];
  const body = markdownToHtml(opts.markdown);
  const logo = opts.logoUrl
    ? `<img class="logo" src="${escapeAttr(opts.logoUrl)}" alt="logo" />`
    : '';
  const badge = opts.branded === false ? '' : `<div class="badge">Dibuat dengan Naskah AI</div>`;

  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8">
<title>${escapeAttr(opts.title)}</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Montserrat:wght@700&family=Merriweather:wght@400;700&family=Source+Serif+4:wght@400;600&display=swap" rel="stylesheet">
<style>
  @page { size: A4; margin: 2.5cm 2.5cm 2.5cm 3cm; }
  html, body { margin: 0; }
  body { font-family: ${pairing.body}; font-size: 12pt; line-height: 1.5; color: #111; text-align: justify; }
  header { text-align: center; margin-bottom: 1.2cm; }
  .logo { max-height: 1.6cm; margin-bottom: .4cm; }
  h1.doc-title { font-family: ${pairing.heading}; font-size: 26pt; text-align: center; margin: 0 0 .2cm; }
  .author { text-align: center; color: #555; font-size: 11pt; margin-bottom: .6cm; }
  h1 { font-family: ${pairing.heading}; font-size: 20pt; margin: 18pt 0 8pt; }
  h2 { font-family: ${pairing.heading}; font-size: 16pt; margin: 14pt 0 6pt; }
  h3 { font-family: ${pairing.heading}; font-size: 13pt; margin: 12pt 0 6pt; }
  p { margin: 0 0 10pt; }
  ul, ol { margin: 0 0 10pt 18pt; }
  code { font-family: ui-monospace, monospace; background: #f3f3f3; padding: 1px 4px; border-radius: 3px; }
  .badge { position: fixed; bottom: 0.8cm; left: 0; right: 0; text-align: center; font-size: 8pt; color: #999; }
  @media print { .badge { position: fixed; } }
</style></head>
<body>
  <header>${logo}<h1 class="doc-title">${escapeAttr(opts.title)}</h1>
  ${opts.author ? `<div class="author">${escapeAttr(opts.author)}</div>` : ''}</header>
  <main>${body}</main>
  ${badge}
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 400); };</script>
</body></html>`;

  const w = window.open('', '_blank');
  if (!w) {
    alert('Popup diblokir. Izinkan popup untuk export PDF.');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  // filename hint for the print dialog
  w.document.title = sanitizeFilename(opts.title);
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
