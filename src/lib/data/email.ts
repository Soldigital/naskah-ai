import { supabase } from '@/lib/supabase';
import { buildDocxBlob } from '@/lib/export/docx';
import { buildPdfBlob } from '@/lib/export/pdfBytes';
import type { FontPairing } from '@/lib/export/pdf';
import { sanitizeFilename } from '@/lib/export/txt';

export type SendFormat = 'pdf' | 'docx';

interface SendOpts {
  format: SendFormat;
  title: string;
  markdown: string;
  to?: string;
  pairing?: FontPairing;
  author?: string;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  let binary = '';
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** Build the document client-side, then POST base64 to send-document (verifies Pro + relays to Resend). */
export async function sendDocument(opts: SendOpts): Promise<{ ok: true }> {
  const blob =
    opts.format === 'docx'
      ? await buildDocxBlob(opts.title, opts.markdown, { pairing: opts.pairing, author: opts.author })
      : await buildPdfBlob(opts.title, opts.markdown, { author: opts.author });

  const filename = `${sanitizeFilename(opts.title)}.${opts.format}`;
  const contentType =
    opts.format === 'docx'
      ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      : 'application/pdf';

  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
  const token = data.session?.access_token;
  if (!token) throw new Error('Kamu harus login.');

  const res = await fetch('/.netlify/functions/send-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      to: opts.to,
      subject: `Dokumen kamu: ${opts.title}`,
      filename,
      contentType,
      contentBase64: await blobToBase64(blob),
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Gagal mengirim (${res.status})`);
  return json as { ok: true };
}
