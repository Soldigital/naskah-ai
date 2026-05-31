import { getUser, isPro, json } from './_admin';

/**
 * Pro-only image search for ebook illustrations.
 * Tries Pexels first, falls back to Pixabay. Keys stay server-side.
 * Body: { query: string, orientation?: 'landscape'|'portrait'|'square' }
 * Returns: { url: string | null }
 */
export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  let user;
  try {
    user = await getUser(event.headers);
  } catch (e) {
    return json(401, { error: (e as Error).message });
  }
  if (!(await isPro(user.id, user.email))) {
    return json(403, { error: 'Fitur ilustrasi khusus Pro.' });
  }

  let query = '';
  let orientation = 'landscape';
  try {
    const b = JSON.parse(event.body || '{}');
    query = String(b.query || '').trim().slice(0, 200);
    if (b.orientation) orientation = String(b.orientation);
  } catch { /* ignore */ }
  if (!query) return json(200, { url: null });
  if (!['landscape', 'portrait', 'square'].includes(orientation)) orientation = 'landscape';

  const url = (await fromPexels(query, orientation)) || (await fromPixabay(query, orientation));
  return json(200, { url });
};

async function fromPexels(query: string, orientation: string): Promise<string | null> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return null;
  try {
    const u = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}` +
      `&per_page=1&orientation=${encodeURIComponent(orientation === 'square' ? 'square' : orientation)}`;
    const res = await fetch(u, { headers: { Authorization: key } });
    if (!res.ok) return null;
    const data = await res.json();
    const p = data?.photos?.[0]?.src;
    return p?.large2x || p?.large || p?.medium || null;
  } catch {
    return null;
  }
}

async function fromPixabay(query: string, orientation: string): Promise<string | null> {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) return null;
  try {
    const o = orientation === 'portrait' ? 'vertical' : orientation === 'landscape' ? 'horizontal' : 'all';
    const u = `https://pixabay.com/api/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(query)}` +
      `&image_type=photo&per_page=3&safesearch=true&orientation=${o}`;
    const res = await fetch(u);
    if (!res.ok) return null;
    const data = await res.json();
    const hit = data?.hits?.[0];
    return hit?.largeImageURL || hit?.webformatURL || null;
  } catch {
    return null;
  }
}
