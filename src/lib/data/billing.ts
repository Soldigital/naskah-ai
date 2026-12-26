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

/** Testing-only: mark the current user Pro without paying (server-gated by ALLOW_PRO_SIMULATION). */
export async function simulatePro(): Promise<{ ok: true }> {
  return postFn('simulate-pro');
}
