import { supabase } from '@/lib/supabase';

export interface LoadedImage {
  bytes: Uint8Array;
  w: number;
  h: number;
  type: 'jpg' | 'png';
}

/** Detect image type + intrinsic dimensions from raw bytes (PNG & JPEG only). */
function probe(bytes: Uint8Array): LoadedImage | null {
  // PNG: 89 50 4E 47 0D 0A 1A 0A, then IHDR (width @16, height @20, big-endian)
  if (bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return { bytes, w: dv.getUint32(16), h: dv.getUint32(20), type: 'png' };
  }
  // JPEG: FF D8 ... scan for SOF marker
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let off = 2;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    while (off + 9 < bytes.length) {
      if (bytes[off] !== 0xff) { off++; continue; }
      const marker = bytes[off + 1];
      // SOF0..SOF15 except DHT(C4), JPG(C8), DAC(CC)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const h = dv.getUint16(off + 5);
        const w = dv.getUint16(off + 7);
        return { bytes, w, h, type: 'jpg' };
      }
      // skip this segment using its length
      const len = dv.getUint16(off + 2);
      if (len < 2) break;
      off += 2 + len;
    }
    // Fallback: type known, dims unknown
    return { bytes, w: 1200, h: 800, type: 'jpg' };
  }
  return null; // unsupported (e.g. webp/gif) → caller uses placeholder
}

async function viaProxy(url: string): Promise<Uint8Array | null> {
  try {
    const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
    const token = data.session?.access_token;
    if (!token) return null;
    const res = await fetch('/.netlify/functions/image-proxy?url=' + encodeURIComponent(url), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.base64) return null;
    return b64ToBytes(json.base64 as string);
  } catch {
    return null;
  }
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Best-effort: fetch a remote image and return its bytes + dimensions for
 * embedding into PDF/DOCX. Tries a direct CORS fetch first, then a server proxy
 * (for hosts that block CORS). Returns null on any failure → caller falls back
 * to a styled placeholder. Only PNG & JPEG are supported by the exporters.
 */
export async function loadExportImage(url?: string | null): Promise<LoadedImage | null> {
  if (!url) return null;
  // 1) direct fetch
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (res.ok) {
      const buf = new Uint8Array(await res.arrayBuffer());
      const probed = probe(buf);
      if (probed) return probed;
    }
  } catch { /* fall through to proxy */ }
  // 2) proxy fallback
  const proxied = await viaProxy(url);
  if (proxied) return probe(proxied);
  return null;
}
