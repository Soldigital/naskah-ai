import { isCloud, uid, db } from './repo';

const FREE_LIMIT = 3;
const LOCAL_KEY = 'naskah.quota';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface LocalQuota { date: string; count: number }

function readLocal(): LocalQuota {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const q = JSON.parse(raw) as LocalQuota;
      if (q.date === today()) return q;
    }
  } catch {
    /* ignore */
  }
  return { date: today(), count: 0 };
}

function writeLocal(q: LocalQuota): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(q));
  } catch {
    /* ignore */
  }
}

/**
 * Atomically check + increment the daily quota. Returns true if the generation
 * is allowed. Cloud uses the Postgres RPC check_and_increment_quota();
 * local uses a per-day browser counter (Free = 3/day).
 */
export async function checkAndIncrementQuota(): Promise<boolean> {
  if (!isCloud()) {
    const q = readLocal();
    if (q.count >= FREE_LIMIT) return false;
    writeLocal({ date: q.date, count: q.count + 1 });
    return true;
  }
  const { data, error } = await db().rpc('check_and_increment_quota');
  if (error) throw error;
  return data === true;
}

export interface UsageInfo { count: number; limit: number; pro: boolean }

/** Read today's usage for display (does not increment). */
export async function getTodayUsage(): Promise<UsageInfo> {
  if (!isCloud()) {
    return { count: readLocal().count, limit: FREE_LIMIT, pro: false };
  }

  const userId = uid();
  const [{ data: sub }, { data: quota }] = await Promise.all([
    db().from('subscriptions').select('plan,status').eq('user_id', userId).maybeSingle(),
    db().from('usage_quota').select('count').eq('user_id', userId).eq('quota_date', today()).maybeSingle(),
  ]);

  const pro = sub?.plan === 'pro' && sub?.status === 'active';
  return { count: quota?.count ?? 0, limit: pro ? Infinity : FREE_LIMIT, pro };
}
