import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { parseMarkdownBlocks, type Block } from './blocks';
import { triggerDownload, sanitizeFilename } from './txt';

interface PdfBytesOpts { author?: string; branded?: boolean }

const PAGE_W = 595.28; // A4 pt
const PAGE_H = 841.89;
const MARGIN = 64;
const CONTENT_W = PAGE_W - MARGIN * 2;
const ACCENT = rgb(0.31, 0.275, 0.898);
const MUTED = rgb(0.45, 0.47, 0.52);

/** Replace smart punctuation with ASCII; drop glyphs StandardFonts can't encode (emoji). */
function clean(s: string): string {
  return (s || '')
    .replace(/[‘’‚‹›]/g, "'")
    .replace(/[“”„«»]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/…/g, '...')
    .replace(/[•●▪]/g, '-')
    .replace(/ /g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
}

/** Build a clean text-layout A4 PDF Blob via pdf-lib (direct download & email attachments). */
export async function buildPdfBlob(title: string, markdown: string, opts: PdfBytesOpts = {}): Promise<Blob> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.TimesRoman);
  const bold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const italic = await pdf.embedFont(StandardFonts.TimesRomanItalic);

  let page = pdf.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;
  const bottomLimit = MARGIN + 24;
  const newPage = () => { page = pdf.addPage([PAGE_W, PAGE_H]); y = PAGE_H - MARGIN; };
  const ensure = (h: number) => { if (y - h < bottomLimit) newPage(); };

  const draw = (text: string, size: number, f = font, color = rgb(0.07, 0.09, 0.15), gap = 4, indent = 0, align: 'left' | 'center' = 'left', lineMul = 1.45) => {
    const maxW = CONTENT_W - indent;
    const words = clean(text).split(/\s+/).filter(Boolean);
    let line = '';
    const lineH = size * lineMul;
    const flush = () => {
      if (!line) return;
      ensure(lineH);
      const tw = f.widthOfTextAtSize(line, size);
      const x = align === 'center' ? MARGIN + (CONTENT_W - tw) / 2 : MARGIN + indent;
      page.drawText(line, { x, y: y - size, size, font: f, color });
      y -= lineH; line = '';
    };
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (f.widthOfTextAtSize(test, size) > maxW && line) flush();
      else line = test;
    }
    flush();
    y -= gap;
  };

  draw(title, 24, bold, rgb(0.1, 0.1, 0.12), 6, 0, 'center', 1.18);
  if (opts.author) draw(opts.author, 11, italic, MUTED, 8, 0, 'center');
  // accent rule under header
  ensure(4);
  page.drawRectangle({ x: MARGIN + (CONTENT_W - 48) / 2, y, width: 48, height: 2.5, color: ACCENT });
  y -= 18;

  const sizeFor = (b: Block) => b.type === 'h1' ? 17 : b.type === 'h2' ? 15 : b.type === 'h3' ? 13 : 11.5;
  for (const b of parseMarkdownBlocks(markdown)) {
    if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') { y -= 6; draw(b.text, sizeFor(b), bold, rgb(0.1, 0.1, 0.12), 4); }
    else if (b.type === 'ul' || b.type === 'ol') draw('-  ' + b.text, 11.5, font, rgb(0.07, 0.09, 0.15), 3, 14);
    else draw(b.text, 11.5, font, rgb(0.07, 0.09, 0.15), 7, 0, 'left', 1.5);
  }

  // footers: page numbers + optional brand
  const pages = pdf.getPages();
  pages.forEach((p, idx) => {
    const num = `${idx + 1}`;
    const nw = font.widthOfTextAtSize(num, 9);
    p.drawText(num, { x: (PAGE_W - nw) / 2, y: MARGIN - 18, size: 9, font, color: MUTED });
    if (opts.branded) {
      const brand = 'Dibuat dengan Naskah AI';
      const bw = font.widthOfTextAtSize(brand, 7.5);
      p.drawText(brand, { x: (PAGE_W - bw) / 2, y: MARGIN - 30, size: 7.5, font, color: rgb(0.62, 0.64, 0.68) });
    }
  });

  const bytes = await pdf.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

export async function downloadNaskahPdf(title: string, markdown: string, opts: PdfBytesOpts = {}): Promise<void> {
  const blob = await buildPdfBlob(title, markdown, opts);
  triggerDownload(blob, sanitizeFilename(title || 'naskah') + '.pdf');
}
