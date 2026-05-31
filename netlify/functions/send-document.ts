import { getUser, isPro, json } from './_admin';

/** Pro-only: email a generated document (PDF/Word) via Resend. Client sends a base64 attachment. */
export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  let user;
  try {
    user = await getUser(event.headers);
  } catch (e) {
    return json(401, { error: (e as Error).message });
  }
  if (!(await isPro(user.id, user.email))) {
    return json(403, { error: 'Fitur kirim email hanya untuk pengguna Pro.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return json(500, { error: 'RESEND_API_KEY belum diset di server.' });
  const from = process.env.EMAIL_FROM || 'Naskah AI <onboarding@resend.dev>';

  let body: any;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { error: 'Bad payload' });
  }

  const to = ((body.to as string) || user.email || '').trim();
  if (!to) return json(400, { error: 'Email tujuan tidak ada.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return json(400, { error: 'Email tujuan tidak valid.' });
  const { filename, contentBase64, contentType, subject } = body;
  if (!filename || !contentBase64) return json(400, { error: 'Lampiran tidak lengkap.' });
  const ALLOWED_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (contentType && !ALLOWED_TYPES.includes(String(contentType))) {
    return json(400, { error: 'Tipe lampiran tidak didukung.' });
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from,
        to,
        subject: subject || 'Dokumen kamu dari Naskah AI',
        html: `<p>Halo,</p><p>Terlampir dokumen kamu: <strong>${escapeHtml(filename)}</strong>.</p>
               <p>Dibuat dengan Naskah AI &amp; Ebook Generator.</p>`,
        attachments: [{ filename, content: contentBase64, content_type: contentType }],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return json(502, { error: data?.message || 'Gagal mengirim email.' });
    return json(200, { ok: true, id: data.id });
  } catch (e) {
    return json(500, { error: (e as Error).message });
  }
};

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
