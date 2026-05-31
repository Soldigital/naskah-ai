import { json } from './_admin';

const PRO_PRICE = 149000; // promo amount actually charged
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Normalize Indonesian phone to E.164 (+62…). Returns '' if too short. */
function normalizePhone(raw: string): string {
  let d = String(raw || '').replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = '+' + d.slice(1).replace(/\D/g, '');
  else { d = d.replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); else if (!d.startsWith('62')) d = '62' + d; d = '+' + d; }
  return d.replace(/\D/g, '').length < 9 ? '' : d;
}

/**
 * PUBLIC checkout (no auth): create a Xendit invoice for a buyer (name + email + WhatsApp).
 * On payment, xendit-webhook provisions the account (createUser + grantPro + email link).
 * Body: { name, email, whatsapp }
 * Returns: { invoice_url }
 */
export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  const secret = process.env.XENDIT_SECRET_KEY;
  if (!secret) return json(500, { error: 'XENDIT_SECRET_KEY belum diset di server.' });

  let email = '';
  let name = '';
  let whatsapp = '';
  try {
    const body = JSON.parse(event.body || '{}');
    email = String(body.email || '').trim().toLowerCase();
    name = String(body.name || '').trim().slice(0, 100);
    whatsapp = normalizePhone(body.whatsapp);
  } catch {
    return json(400, { error: 'Bad payload' });
  }
  if (!name) return json(400, { error: 'Nama wajib diisi.' });
  if (!EMAIL.test(email)) return json(400, { error: 'Email tidak valid.' });
  if (!whatsapp) return json(400, { error: 'Nomor WhatsApp tidak valid.' });

  const origin = event.headers.origin || `https://${event.headers.host || ''}`;
  const rnd = Math.random().toString(36).slice(2, 10);
  const externalId = `buy_${Date.now()}_${rnd}`;

  try {
    const res = await fetch('https://api.xendit.co/v2/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + Buffer.from(secret + ':').toString('base64'),
      },
      body: JSON.stringify({
        external_id: externalId,
        amount: PRO_PRICE,
        currency: 'IDR',
        payer_email: email,
        description: 'Naskah AI — Akses Pro (Lifetime) [Promo]',
        success_redirect_url: `${origin}/checkout/success`,
        failure_redirect_url: `${origin}/checkout?status=failed`,
        customer: {
          given_names: name,
          email,
          mobile_number: whatsapp,
        },
        metadata: { name, whatsapp },
        items: [{ name: 'Pro Lifetime', quantity: 1, price: PRO_PRICE }],
      }),
    });
    const data = await res.json();
    if (!res.ok) return json(502, { error: data?.message || 'Gagal membuat invoice Xendit.' });
    return json(200, { invoice_url: data.invoice_url, id: data.id });
  } catch (e) {
    return json(500, { error: (e as Error).message });
  }
};
