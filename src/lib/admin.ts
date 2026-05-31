/**
 * Admin / creator allowlist. Listed emails are treated as Pro automatically
 * (client + server), without needing a subscriptions row.
 * The auth account itself must still exist (create in Supabase dashboard or sign up once).
 */
export const ADMIN_EMAILS = ['admin@nusantaracreative.com'];

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}
