import { supabase } from '@/lib/supabase';

export const PRO_NORMAL = 349000;
export const PRO_PRICE = 149000; // promo (amount actually charged)
export const PRO_NORMAL_LABEL = 'Rp 349.000';
export const PRO_PRICE_LABEL = 'Rp 149.000';

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
  const token = data.session?.access_token;
  if (!token) throw new Error('Kamu harus login untuk upgrade.');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

async function postFn<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/.netlify/functions/${path}`, {
    method: 'POST',
    headers: await authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Gagal (${res.status})`);
  return json as T;
}

/** Create a Xendit sandbox invoice; returns the hosted checkout URL. */
export async function createInvoice(): Promise<{ invoice_url: string }> {
  return postFn('create-invoice', { redirect: `${location.origin}/app/pro?status=success` });
}

export interface CheckoutInput { name: string; email: string; whatsapp: string }

/** PUBLIC checkout (no login): create an invoice for a buyer (name + email + WhatsApp). */
export async function createCheckout(input: CheckoutInput): Promise<{ invoice_url: string }> {
  const res = await fetch('/.netlify/functions/create-checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Gagal (${res.status})`);
  return json as { invoice_url: string };
}

/** Testing-only: mark the current user Pro without paying (server-gated by ALLOW_PRO_SIMULATION). */
export async function simulatePro(): Promise<{ ok: true }> {
  return postFn('simulate-pro');
}
