import { supabase } from '@/lib/supabase';

export type ImageOrientation = 'landscape' | 'portrait' | 'square';

/**
 * Best-effort illustration search via the Pro-only image-search function
 * (Pexels → Pixabay). Returns null on any failure (e.g. function not available
 * under plain `vite dev`, no result, not Pro) so callers can fall back gracefully.
 */
export async function searchImage(query: string, orientation: ImageOrientation = 'landscape'): Promise<string | null> {
  if (!query.trim()) return null;
  try {
    const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
    const token = data.session?.access_token;
    if (!token) return null;
    const res = await fetch('/.netlify/functions/image-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ query, orientation }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.url as string) || null;
  } catch {
    return null;
  }
}
