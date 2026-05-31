import { triggerDownload, sanitizeFilename } from '@/lib/export/txt';
import { buildEbookHtml } from './ebookHtml';
import type { GeneratedEbook } from './types';

/** Open the ebook in a print window and trigger "Save as PDF" (A4/A5 per input). */
export function printEbookPdf(ebook: GeneratedEbook, branded: boolean): void {
  const html = buildEbookHtml(ebook, { branded });
  const w = window.open('', '_blank');
  if (!w) {
    alert('Popup diblokir. Izinkan popup untuk export PDF.');
    return;
  }
  w.document.open();
  w.document.write(html + `<script>window.onload=function(){setTimeout(function(){window.print();},600);};<\/script>`);
  w.document.close();
  w.document.title = sanitizeFilename(ebook.title);
}

/** Download the ebook as a self-contained HTML file. */
export function downloadEbookHtml(ebook: GeneratedEbook, branded: boolean): void {
  const html = buildEbookHtml(ebook, { branded });
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, sanitizeFilename(ebook.title) + '.html');
}
