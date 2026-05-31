import { getUser, isPro, json } from './_admin';

/**
 * Pro-only image proxy for export (PDF/DOCX) image embedding.
 * Fetches a remote image from an allowlisted host and returns it base64-encoded,
 * sidestepping browser CORS limits. Allowlist guards against SSRF.
 * Query: ?url=<encoded image url>
 * Returns: { base64, contentType }
 */
const ALLOW_HOSTS = [
  'images.pexels.com',
  'pixabay.com',
  'cdn.pixabay.com',
  'res.cloudinary.com',
];

function hostAllowed(host: string): boolean {
  const h = host.toLowerCase();
  return ALLOW_HOSTS.some((a) => h === a || h.endsWith('.' + a) || (a === 'res.cloudinary.com' && h.endsWith('.cloudinary.com')));
}

export const handler = async (event: any) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'Method not allowed' });

  let user;
  try {
    user = await getUser(event.headers);
  } catch (e) {
    return json(401, { error: (e as Error).message });
  }
  if (!(await isPro(user.id, user.email))) {
    return json(403, { error: 'Fitur ekspor gambar khusus Pro.' });
  }

  const raw = event.queryStringParameters?.url || '';
  if (!raw) return json(400, { error: 'Parameter url kosong.' });

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return json(400, { error: 'URL tidak valid.' });
  }
  if (target.protocol !== 'https:' || !hostAllowed(target.hostname)) {
    return json(403, { error: 'Host gambar tidak diizinkan.' });
  }

  try {
    const res = await fetch(target.toString());
    if (!res.ok) return json(502, { error: 'Gagal mengambil gambar.' });
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) return json(415, { error: 'Bukan berkas gambar.' });
    const buf = Buffer.from(await res.arrayBuffer());
    // guard against very large images
    if (buf.length > 8 * 1024 * 1024) return json(413, { error: 'Gambar terlalu besar.' });
    return json(200, { base64: buf.toString('base64'), contentType });
  } catch (e) {
    return json(500, { error: (e as Error).message });
  }
};
