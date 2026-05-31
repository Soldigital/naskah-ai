import { admin, grantPro, json } from './_admin';

/**
 * Xendit invoice webhook. Configure in Xendit dashboard:
 *   URL   = https://<domain>/.netlify/functions/xendit-webhook
 *   Token = must equal XENDIT_CALLBACK_TOKEN
 *
 * external_id formats:
 *   pro_<userId>_<ts>   → in-app purchase by a logged-in user → grant Pro to that user.
 *   buy_<ts>_<rnd>      → public checkout by email → provision account (create + grant + email link).
 */
export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  const expected = process.env.XENDIT_CALLBACK_TOKEN;
  const got = event.headers['x-callback-token'] || event.headers['X-Callback-Token'];
  if (!expected || got !== expected) return json(401, { error: 'Invalid callback token' });

  let payload: any;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { error: 'Bad payload' });
  }

  const status = String(payload.status || '').toUpperCase();
  const externalId = String(payload.external_id || '');
  if (status !== 'PAID' && status !== 'SETTLED') {
    return json(200, { ok: true, ignored: status }); // ack non-paid events
  }

  try {
    const name = String(payload.metadata?.name || payload.customer?.given_names || '').trim();
    const whatsapp = String(payload.metadata?.whatsapp || payload.customer?.mobile_number || '').trim();
    const email0 = String(payload.payer_email || '').trim().toLowerCase();

    // Flow A: logged-in in-app purchase → grant to known user id.
    const m = externalId.match(/^pro_([0-9a-fA-F-]{36})_/);
    if (m) {
      await grantPro(m[1], 'xendit', payload.id);
      await notifyAdmin({ name, email: email0, whatsapp, payload }).catch(() => {});
      return json(200, { ok: true });
    }

    // Flow B: public email checkout → provision account by payer email.
    if (externalId.startsWith('buy_')) {
      const email = email0;
      if (!email) return json(200, { ok: true, ignored: 'no-email' });

      const userId = await ensureUser(email, { name, whatsapp });
      if (!userId) return json(500, { error: 'Gagal menyiapkan akun.' });
      await grantPro(userId, 'xendit', payload.id);
      await sendAccessEmail(email, payload).catch(() => {}); // best-effort
      await notifyAdmin({ name, email, whatsapp, payload }).catch(() => {}); // best-effort
      return json(200, { ok: true });
    }

    return json(200, { ok: true, ignored: 'unknown-external-id' });
  } catch (e) {
    return json(500, { error: (e as Error).message });
  }
};

/** Create the auth user if absent; return its id. Stores name/whatsapp in user metadata. */
async function ensureUser(email: string, info?: { name?: string; whatsapp?: string }): Promise<string | null> {
  const a = admin();
  const user_metadata: Record<string, string> = {};
  if (info?.name) user_metadata.full_name = info.name;
  if (info?.whatsapp) user_metadata.whatsapp = info.whatsapp;
  const created = await a.auth.admin.createUser({ email, email_confirm: true, user_metadata });
  if (created.data?.user?.id) return created.data.user.id;
  // Already exists (or error) → look it up.
  const list = await a.auth.admin.listUsers({ perPage: 1000 } as any);
  const found = list.data?.users?.find((u: any) => (u.email || '').toLowerCase() === email);
  return found?.id ?? null;
}

/** Email the buyer a "set password & sign in" link via Resend (best-effort). */
async function sendAccessEmail(email: string, payload: any): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const from = process.env.EMAIL_FROM || 'Naskah AI <onboarding@resend.dev>';
  const origin = inferOrigin(payload);

  let actionLink = `${origin}/auth`;
  try {
    const { data } = await admin().auth.admin.generateLink({
      type: 'recovery',
      email,
      options: { redirectTo: `${origin}/auth` },
    } as any);
    if (data?.properties?.action_link) actionLink = data.properties.action_link;
  } catch { /* fall back to /auth */ }

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      from,
      to: email,
      subject: 'Akses Naskah AI kamu sudah aktif 🎉',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
          <h2>Terima kasih! Pembayaran berhasil.</h2>
          <p>Akun <strong>${escapeHtml(email)}</strong> sudah aktif (Pro Lifetime).</p>
          <p>Klik tombol di bawah untuk mengatur password & masuk:</p>
          <p><a href="${actionLink}" style="display:inline-block;background:#4f46e5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Set Password & Masuk</a></p>
          <p style="color:#666;font-size:13px">Atau kamu bisa langsung "Masuk dengan Google" memakai email yang sama.</p>
          <p style="color:#999;font-size:12px">Jika tombol tidak berfungsi, salin tautan ini:<br>${actionLink}</p>
        </div>`,
    }),
  });
}

/** Best-effort admin notification of a paid order via Telegram and/or CallMeBot (both free, both optional). */
async function notifyAdmin(info: { name: string; email: string; whatsapp: string; payload: any }): Promise<void> {
  const amount = info.payload?.amount ? `Rp${Number(info.payload.amount).toLocaleString('id-ID')}` : 'Rp149.000';
  const text =
    `💰 Order LUNAS - Naskah AI\n` +
    `Nama: ${info.name || '-'}\n` +
    `Email: ${info.email || '-'}\n` +
    `WA: ${info.whatsapp || '-'}\n` +
    `Jumlah: ${amount}\n` +
    `ID: ${info.payload?.id || '-'}`;

  await Promise.allSettled([notifyTelegram(text), notifyCallMeBot(text)]);
}

/** Telegram bot notification (gratis & andal). Needs TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID. */
async function notifyTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  });
}

/** CallMeBot WhatsApp notification (gratis). Needs CALLMEBOT_PHONE + CALLMEBOT_APIKEY. */
async function notifyCallMeBot(text: string): Promise<void> {
  const phone = process.env.CALLMEBOT_PHONE;
  const apikey = process.env.CALLMEBOT_APIKEY;
  if (!phone || !apikey) return;
  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}` +
    `&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apikey)}`;
  await fetch(url);
}

function inferOrigin(payload: any): string {
  const url = String(payload?.success_redirect_url || '');
  try { return new URL(url).origin; } catch { return ''; }
}

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
