import { isCloud, uid, db } from './repo';

const PENDING_KEY = 'naskah.pendingRef';

/** Capture a `?ref=CODE` query param into localStorage (survives OAuth redirect). */
export function captureReferralFromUrl(): void {
  try {
    const ref = new URLSearchParams(location.search).get('ref');
    if (ref && ref.length >= 8) localStorage.setItem(PENDING_KEY, ref);
  } catch {
    /* ignore */
  }
}

/**
 * Redeem a pending referral code once, after login. The Postgres function
 * record_referral() ignores self-referral and already-referred users.
 */
export async function redeemPendingReferral(): Promise<void> {
  if (!isCloud()) return;
  let code: string | null = null;
  try {
    code = localStorage.getItem(PENDING_KEY);
  } catch {
    return;
  }
  if (!code || code === uid()) {
    safeClear();
    return;
  }
  try {
    await db().rpc('record_referral', { ref_code: code });
  } catch {
    /* ignore — best-effort */
  } finally {
    safeClear();
  }
}

/** The current user's shareable referral link (code = user id). */
export function referralLink(): string {
  const code = uid();
  return code ? `${location.origin}/?ref=${code}` : '';
}

/** Read the current user's referral count from their profile. */
export async function getReferralCount(): Promise<number> {
  if (!isCloud()) return 0;
  try {
    const { data } = await db().from('profiles').select('referral_count').eq('id', uid()).maybeSingle();
    return data?.referral_count ?? 0;
  } catch {
    return 0;
  }
}

function safeClear(): void {
  try { localStorage.removeItem(PENDING_KEY); } catch { /* ignore */ }
}
