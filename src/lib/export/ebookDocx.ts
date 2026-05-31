import {
  Document, Packer, Paragraph, HeadingLevel, TextRun, AlignmentType, ImageRun,
} from 'docx';
import { parseMarkdownBlocks } from './blocks';
import { triggerDownload, sanitizeFilename } from './txt';
import { loadExportImage } from './imageLoad';
import type { FontPairing } from './pdf';
import type { GeneratedEbook } from '@/features/ebook/types';

const HEADING_FONT: Record<FontPairing, string> = { formal: 'Merriweather', modern: 'Montserrat' };
const BODY_FONT: Record<FontPairing, string> = { formal: 'Source Serif 4', modern: 'Inter' };

/** Build an image paragraph (centered) sized to a target width, preserving aspect. */
async function imagePara(url: string | undefined, targetW: number): Promise<Paragraph | null> {
  const img = await loadExportImage(url);
  if (!img) return null;
  const aspect = img.w > 0 ? img.h / img.w : 0.6;
  const width = targetW;
  const height = Math.round(targetW * aspect);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 80 },
    children: [
      new ImageRun({
        data: img.bytes,
        transformation: { width, height },
      } as any),
    ],
  });
}

function bodyParagraphs(markdown: string, bodyFont: string, headingFont: string): Paragraph[] {
  const out: Paragraph[] = [];
  for (const b of parseMarkdownBlocks(markdown)) {
    if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') {
      const level = b.type === 'h1' ? HeadingLevel.HEADING_2 : b.type === 'h2' ? HeadingLevel.HEADING_3 : HeadingLevel.HEADING_4;
      const size = b.type === 'h1' ? 30 : b.type === 'h2' ? 27 : 24;
      out.push(new Paragraph({
        heading: level, spacing: { before: 200, after: 80 },
        children: [new TextRun({ text: b.text, bold: true, font: headingFont, size })],
      }));
    } else if (b.type === 'ul' || b.type === 'ol') {
      out.push(new Paragraph({
        bullet: b.type === 'ul' ? { level: 0 } : undefined,
        spacing: { after: 60 },
        children: [new TextRun({ text: (b.type === 'ol' ? '• ' : '') + b.text, font: bodyFont, size: 24 })],
      }));
    } else {
      out.push(new Paragraph({
        alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 340 },
        children: [new TextRun({ text: b.text, font: bodyFont, size: 24 })],
      }));
    }
  }
  return out;
}

/** Build a Word (DOCX) ebook with cover, per-chapter page breaks, and embedded images. */
export async function buildEbookDocxBlob(ebook: GeneratedEbook, opts: { branded: boolean }): Promise<Blob> {
  const pairing = ebook.input.pairing || 'formal';
  const headingFont = HEADING_FONT[pairing];
  const bodyFont = BODY_FONT[pairing];
  const TARGET_W = ebook.input.pageSize === 'A5' ? 360 : 460;

  const children: Paragraph[] = [];

  /* Cover */
  const coverImg = await imagePara(ebook.coverImage, TARGET_W);
  if (coverImg) children.push(coverImg);
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 240, after: 80 },
    children: [new TextRun({ text: ebook.title || 'Tanpa Judul', bold: true, font: headingFont, size: 60 })],
  }));
  if (ebook.input.tagline) children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: ebook.input.tagline, italics: true, font: bodyFont, size: 26, color: '666666' })],
  }));
  if (ebook.premise) children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: ebook.premise, font: bodyFont, size: 22, color: '555555' })],
  }));
  if (ebook.input.author) children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: 'oleh ' + ebook.input.author, font: bodyFont, size: 24 })],
  }));

  /* Pendahuluan */
  if (ebook.intro || ebook.premise) {
    children.push(sectionTitle('Pendahuluan', headingFont));
    children.push(...bodyParagraphs(ebook.intro || ebook.premise || '', bodyFont, headingFont));
  }

  /* Chapters — each on a new page */
  for (let i = 0; i < ebook.chapters.length; i++) {
    const c = ebook.chapters[i];
    children.push(new Paragraph({
      pageBreakBefore: true, spacing: { after: 20 },
      children: [new TextRun({ text: `BAB ${i + 1}`, bold: true, font: headingFont, size: 20, color: '4F46E5' })],
    }));
    children.push(new Paragraph({
      heading: HeadingLevel.HEADING_1, spacing: { after: 120 },
      children: [new TextRun({ text: c.title, bold: true, font: headingFont, size: 40 })],
    }));
    const chImg = await imagePara(c.image, TARGET_W);
    if (chImg) children.push(chImg);
    children.push(...bodyParagraphs(c.body, bodyFont, headingFont));
  }

  /* Penutup */
  if (ebook.closing) {
    children.push(sectionTitle('Penutup', headingFont, true));
    children.push(...bodyParagraphs(ebook.closing, bodyFont, headingFont));
  }

  if (opts.branded) children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 240 },
    children: [new TextRun({ text: 'Dibuat dengan Naskah AI & Ebook Generator', font: bodyFont, size: 16, color: '999999' })],
  }));

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBlob(doc);
}

function sectionTitle(text: string, headingFont: string, pageBreak = true): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1, pageBreakBefore: pageBreak, spacing: { after: 120 },
    children: [new TextRun({ text, bold: true, font: headingFont, size: 40 })],
  });
}

export async function downloadEbookDocx(ebook: GeneratedEbook, branded: boolean): Promise<void> {
  const blob = await buildEbookDocxBlob(ebook, { branded });
  triggerDownload(blob, sanitizeFilename(ebook.title || 'ebook') + '.docx');
}
