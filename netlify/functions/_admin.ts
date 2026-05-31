// Shared helpers for Netlify Functions. Underscore-prefixed → not exposed as an endpoint.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export function admin(): SupabaseClient {
  if (!SUPABASE_URL || !SERVICE_ROLE) {
    throw new Error('Supabase server env (URL / SERVICE_ROLE_KEY) belum diset.');
  }
  return createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });
}

export interface AuthedUser {
  id: string;
  email: string | null;
}

/** Verify the Supabase access token from the Authorization header. */
export async function getUser(headers: Record<string, string | undefined>): Promise<AuthedUser> {
  const raw = headers.authorization || headers.Authorization || '';
  const token = raw.startsWith('Bearer ') ? raw.slice(7) : '';
  if (!token) throw new Error('Tidak terautentikasi.');
  const { data, error } = await admin().auth.getUser(token);
  if (error || !data.user) throw new Error('Sesi tidak valid.');
  return { id: data.user.id, email: data.user.email ?? null };
}

const ADMIN_EMAILS = ['admin@nusantaracreative.com'];

export function isAdmin(email?: string | null): boolean {
  return !!email && ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export async function isPro(userId: string, email?: string | null): Promise<boolean> {
  if (email && ADMIN_EMAILS.includes(email.trim().toLowerCase())) return true;
  const { data } = await admin()
    .from('subscriptions')
    .select('plan,status')
    .eq('user_id', userId)
    .maybeSingle();
  return data?.plan === 'pro' && data?.status === 'active';
}

/** Upsert a lifetime Pro entitlement (current_period_end = null = lifetime). */
export async function grantPro(userId: string, provider: string, externalId?: string): Promise<void> {
  const { error } = await admin().from('subscriptions').upsert(
    {
      user_id: userId,
      plan: 'pro',
      status: 'active',
      provider,
      external_id: externalId ?? null,
      current_period_end: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
}

/** Revoke Pro entitlement (admin action). */
export async function revokePro(userId: string): Promise<void> {
  const { error } = await admin().from('subscriptions').upsert(
    {
      user_id: userId,
      plan: 'free',
      status: 'canceled',
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
}

export function json(statusCode: number, body: unknown) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}
