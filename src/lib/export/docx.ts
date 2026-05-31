import {
  Document, Packer, Paragraph, HeadingLevel, TextRun, AlignmentType,
} from 'docx';
import { parseMarkdownBlocks } from './blocks';
import { triggerDownload, sanitizeFilename } from './txt';
import type { FontPairing } from './pdf';

interface DocxOpts {
  pairing?: FontPairing;
  author?: string;
}

const HEADING_FONT: Record<FontPairing, string> = { formal: 'Merriweather', modern: 'Montserrat' };
const BODY_FONT: Record<FontPairing, string> = { formal: 'Source Serif 4', modern: 'Inter' };

/** Build a Word (DOCX) Blob from Markdown. */
export async function buildDocxBlob(title: string, markdown: string, opts: DocxOpts = {}): Promise<Blob> {
  const pairing = opts.pairing || 'formal';
  const headingFont = HEADING_FONT[pairing];
  const bodyFont = BODY_FONT[pairing];

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: title, bold: true, size: 56, font: headingFont })],
    }),
  ];
  if (opts.author) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [new TextRun({ text: opts.author, italics: true, size: 22, font: bodyFont, color: '666666' })],
    }));
  }

  for (const b of parseMarkdownBlocks(markdown)) {
    if (b.type === 'h1' || b.type === 'h2' || b.type === 'h3') {
      const level = b.type === 'h1' ? HeadingLevel.HEADING_1
        : b.type === 'h2' ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
      const size = b.type === 'h1' ? 36 : b.type === 'h2' ? 30 : 26;
      children.push(new Paragraph({
        heading: level,
        spacing: { before: 200, after: 80 },
        children: [new TextRun({ text: b.text, bold: true, font: headingFont, size })],
      }));
    } else if (b.type === 'ul' || b.type === 'ol') {
      children.push(new Paragraph({
        bullet: b.type === 'ul' ? { level: 0 } : undefined,
        spacing: { after: 60 },
        children: [new TextRun({ text: (b.type === 'ol' ? '• ' : '') + b.text, font: bodyFont, size: 24 })],
      }));
    } else {
      children.push(new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 120, line: 360 },
        children: [new TextRun({ text: b.text, font: bodyFont, size: 24 })],
      }));
    }
  }

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBlob(doc);
}

export async function downloadDocx(title: string, markdown: string, opts: DocxOpts = {}): Promise<void> {
  const blob = await buildDocxBlob(title, markdown, opts);
  triggerDownload(blob, sanitizeFilename(title) + '.docx');
}
