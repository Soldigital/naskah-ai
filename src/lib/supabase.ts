import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Supabase is OPTIONAL for the local-first MVP. If env vars are absent the app
 * runs in "local mode": BYOK keys + history live in the browser only.
 * Auth + cloud sync activate once these are configured. See docs/10 & docs/16.
 */
export const supabaseEnabled = !!(url && anonKey);

export const supabase: SupabaseClient | null = supabaseEnabled
  ? createClient(url, anonKey)
  : null;
