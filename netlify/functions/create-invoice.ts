import { getUser, json } from './_admin';

const PRO_PRICE = 149000; // promo amount actually charged

export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  const secret = process.env.XENDIT_SECRET_KEY;
  if (!secret) return json(500, { error: 'XENDIT_SECRET_KEY belum diset di server.' });

  let user;
  try {
    user = await getUser(event.headers);
  } catch (e) {
    return json(401, { error: (e as Error).message });
  }

  const origin = event.headers.origin || `https://${event.headers.host || ''}`;
  let redirect = `${origin}/app/pro?status=success`;
  try {
    const body = JSON.parse(event.body || '{}');
    if (body.redirect) redirect = body.redirect;
  } catch { /* ignore */ }

  const externalId = `pro_${user.id}_${Date.now()}`;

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
        payer_email: user.email || undefined,
        description: 'Naskah AI — Upgrade Pro (Lifetime) [Promo]',
        success_redirect_url: redirect,
        failure_redirect_url: redirect.replace('status=success', 'status=failed'),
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
