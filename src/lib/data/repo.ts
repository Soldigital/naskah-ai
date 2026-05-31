import { supabase, supabaseEnabled } from '@/lib/supabase';
import { useSession } from '@/store/session';

/** True when we should read/write to Supabase (env configured AND a live session). */
export function isCloud(): boolean {
  return supabaseEnabled && !!useSession.getState().session;
}

/** Current user id (cloud only). */
export function uid(): string | null {
  return useSession.getState().user?.id ?? null;
}

export function db() {
  if (!supabase) throw new Error('Supabase tidak dikonfigurasi.');
  return supabase;
}
