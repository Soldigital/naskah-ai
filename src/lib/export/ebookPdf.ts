import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from 'pdf-lib';
import { parseMarkdownBlocks } from './blocks';
import { triggerDownload, sanitizeFilename } from './txt';
import { loadExportImage, type LoadedImage } from './imageLoad';
import type { GeneratedEbook } from '@/features/ebook/types';

/* ---------- page geometry (points) ---------- */
const PAGE = {
  A4: { w: 595.28, h: 841.89, margin: 64 },
  A5: { w: 419.53, h: 595.28, margin: 48 },
};

const ACCENT = rgb(0.31, 0.275, 0.898); // #4f46e5
const INK = rgb(0.1, 0.11, 0.15);
const MUTED = rgb(0.42, 0.45, 0.5);
const LINE = rgb(0.85, 0.86, 0.9);
const PLACEHOLDER_BG = rgb(0.93, 0.94, 0.99);

interface Fonts { body: PDFFont; bold: PDFFont; italic: PDFFont }

/** Replace smart punctuation with ASCII; drop glyphs the StandardFonts can't encode (e.g. emoji). */
function clean(s: string): string {
  return (s || '')
    .replace(/[‘’‚‹›]/g, "'")
    .replace(/[“”„«»]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/…/g, '...')
    .replace(/[•●▪]/g, '-')
    .replace(/ /g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, ''); // keep Latin-1 / WinAnsi range
}

export async function buildEbookPdfBlob(ebook: GeneratedEbook, opts: { branded: boolean }): Promise<Blob> {
  const geo = PAGE[ebook.input.pageSize] || PAGE.A4;
  const modern = ebook.input.pairing === 'modern';

  const pdf = await PDFDocument.create();
  const fonts: Fonts = {
    body: await pdf.embedFont(modern ? StandardFonts.Helvetica : StandardFonts.TimesRoman),
    bold: await pdf.embedFont(modern ? StandardFonts.HelveticaBold : StandardFonts.TimesRomanBold),
    italic: await pdf.embedFont(modern ? StandardFonts.HelveticaOblique : StandardFonts.TimesRomanItalic),
  };

  const M = geo.margin;
  const contentW = geo.w - M * 2;
  const bottomLimit = M + 26; // leave room for footer

  let page: PDFPage = pdf.addPage([geo.w, geo.h]);
  let y = geo.h - M;

  const newPage = () => { page = pdf.addPage([geo.w, geo.h]); y = geo.h - M; };
  const ensure = (h: number) => { if (y - h < bottomLimit) newPage(); };

  /** Word-wrap + paginate a text block. Returns nothing; advances y. */
  function drawText(text: string, o: {
    font: PDFFont; size: number; color?: RGB; align?: 'left' | 'center'; indent?: number;
    lineGap?: number; gapAfter?: number;
  }) {
    const color = o.color || INK;
    const indent = o.indent || 0;
    const maxW = contentW - indent;
    const lineH = o.size * (o.lineGap ?? 1.42);
    const words = clean(text).split(/\s+/).filter(Boolean);
    let line = '';
    const flush = () => {
      if (!line) return;
      ensure(lineH);
      const tw = o.font.widthOfTextAtSize(line, o.size);
      const x = o.align === 'center' ? M + (contentW - tw) / 2 : M + indent;
      page.drawText(line, { x, y: y - o.size, size: o.size, font: o.font, color });
      y -= lineH; line = '';
    };
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (o.font.widthOfTextAtSize(test, o.size) > maxW && line) flush();
      else line = test;
    }
    flush();
    if (o.gapAfter) y -= o.gapAfter;
  }

  function rule(width = 48, gapBefore = 6, gapAfter = 12) {
    y -= gapBefore;
    ensure(4);
    page.drawRectangle({ x: M, y, width, height: 2.5, color: ACCENT });
    y -= gapAfter;
  }

  /** Draw an image (or placeholder) framed at content width, then a caption. */
  async function drawFigure(img: LoadedImage | null, caption: string, maxFracH: number, chapterNo?: number) {
    const drawW = contentW;
    const aspect = img && img.w > 0 ? img.h / img.w : 0.6;
    let drawH = drawW * aspect;
    const maxH = (geo.h - M * 2) * maxFracH;
    if (drawH > maxH) drawH = maxH;
    // ensure image + caption fit; otherwise start a fresh page
    ensure(drawH + 22);
    const top = y;
    if (img) {
      const embedded = img.type === 'png' ? await pdf.embedPng(img.bytes) : await pdf.embedJpg(img.bytes);
      // frame
      page.drawRectangle({ x: M - 3, y: top - drawH - 3, width: drawW + 6, height: drawH + 6, color: rgb(1, 1, 1), borderColor: LINE, borderWidth: 1 });
      page.drawImage(embedded, { x: M, y: top - drawH, width: drawW, height: drawH });
    } else {
      page.drawRectangle({ x: M, y: top - drawH, width: drawW, height: drawH, color: PLACEHOLDER_BG, borderColor: LINE, borderWidth: 1 });
      const label = chapterNo ? `BAB ${chapterNo}` : 'ILUSTRASI';
      const ls = 16;
      const lw = fonts.bold.widthOfTextAtSize(label, ls);
      page.drawText(label, { x: M + (drawW - lw) / 2, y: top - drawH / 2 - ls / 2, size: ls, font: fonts.bold, color: ACCENT });
    }
    y = top - drawH - 8;
    if (caption) {
      const cs = 9;
      const ct = clean(caption);
      const cw = fonts.italic.widthOfTextAtSize(ct, cs);
      const cx = M + Math.max(0, (drawW - cw) / 2);
      page.drawText(ct.slice(0, 120), { x: cx, y: y - cs, size: cs, font: fonts.italic, color: MUTED });
      y -= cs + 10;
    } else {
      y -= 4;
    }
  }

  function bodyBlocks(markdown: string) {
    for (const b of parseMarkdownBlocks(markdown)) {
      if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') {
        y -= 8;
        drawText(b.text, { font: fonts.bold, size: b.type === 'h1' ? 15 : b.type === 'h2' ? 13.5 : 12, color: INK, gapAfter: 4 });
      } else if (b.type === 'ul' || b.type === 'ol') {
        drawText('•  ' + b.text, { font: fonts.body, size: 11, color: INK, indent: 14, gapAfter: 3 });
      } else {
        drawText(b.text, { font: fonts.body, size: 11, color: INK, lineGap: 1.5, gapAfter: 7 });
      }
    }
  }

  /* ---------- Cover ---------- */
  const cover = await loadExportImage(ebook.coverImage);
  y = geo.h - M - 6;
  if (cover) {
    await drawFigure(cover, '', 0.42);
    y -= 8;
  } else {
    y -= (geo.h - M * 2) * 0.12;
  }
  drawText(ebook.title || 'Tanpa Judul', { font: fonts.bold, size: ebook.input.pageSize === 'A5' ? 24 : 30, align: 'center', color: INK, lineGap: 1.15, gapAfter: 10 });
  if (ebook.input.tagline) drawText(ebook.input.tagline, { font: fonts.italic, size: 13, align: 'center', color: MUTED, gapAfter: 14 });
  if (ebook.premise) drawText(ebook.premise, { font: fonts.body, size: 11.5, align: 'center', color: MUTED, lineGap: 1.5, gapAfter: 16 });
  if (ebook.input.author) drawText('oleh ' + ebook.input.author, { font: fonts.body, size: 12, align: 'center', color: INK });

  /* ---------- Table of contents ---------- */
  newPage();
  drawText('Daftar Isi', { font: fonts.bold, size: 18, color: INK, gapAfter: 4 });
  rule(48, 4, 14);
  ebook.chapters.forEach((c, idx) => {
    drawText(`${idx + 1}.  ${c.title}`, { font: fonts.body, size: 12, color: INK, gapAfter: 6 });
  });

  /* ---------- Pendahuluan ---------- */
  if (ebook.intro || ebook.premise) {
    newPage();
    drawText('Pendahuluan', { font: fonts.bold, size: 18, color: INK, gapAfter: 4 });
    rule(48, 4, 14);
    bodyBlocks(ebook.intro || ebook.premise || '');
  }

  /* ---------- Chapters (each starts a new page) ---------- */
  for (let i = 0; i < ebook.chapters.length; i++) {
    const c = ebook.chapters[i];
    newPage();
    drawText(`BAB ${i + 1}`, { font: fonts.bold, size: 10.5, color: ACCENT, gapAfter: 2 });
    drawText(c.title, { font: fonts.bold, size: ebook.input.pageSize === 'A5' ? 18 : 21, color: INK, lineGap: 1.15, gapAfter: 2 });
    rule(48, 6, 14);
    const img = await loadExportImage(c.image);
    if (img || c.image) await drawFigure(img, c.title, 0.34, i + 1);
    bodyBlocks(c.body);
  }

  /* ---------- Penutup ---------- */
  if (ebook.closing) {
    newPage();
    drawText('Penutup', { font: fonts.bold, size: 18, color: INK, gapAfter: 4 });
    rule(48, 4, 14);
    bodyBlocks(ebook.closing);
  }

  /* ---------- footers (page numbers + brand), skip cover ---------- */
  const pages = pdf.getPages();
  pages.forEach((p, idx) => {
    if (idx === 0) return; // cover
    const num = `${idx}`;
    const nw = fonts.body.widthOfTextAtSize(num, 9);
    p.drawText(num, { x: (geo.w - nw) / 2, y: M - 18, size: 9, font: fonts.body, color: MUTED });
    if (opts.branded) {
      const brand = 'Dibuat dengan Naskah AI & Ebook Generator';
      const bw = fonts.body.widthOfTextAtSize(brand, 7.5);
      p.drawText(brand, { x: (geo.w - bw) / 2, y: M - 30, size: 7.5, font: fonts.body, color: rgb(0.6, 0.62, 0.66) });
    }
  });

  const bytes = await pdf.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

export async function downloadEbookPdf(ebook: GeneratedEbook, branded: boolean): Promise<void> {
  const blob = await buildEbookPdfBlob(ebook, { branded });
  triggerDownload(blob, sanitizeFilename(ebook.title || 'ebook') + '.pdf');
}
