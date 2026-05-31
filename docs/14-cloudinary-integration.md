# 14 — Cloudinary / Logo Integration

Users brand their documents by pasting a **Logo URL**. The URL is validated before use, then placed on
cover/header/footer/back cover.

## 1. Accepted inputs (master prompt)
- Formats: **PNG, JPG, JPEG, WEBP**.
- Cloudinary URLs (e.g. `https://res.cloudinary.com/<cloud>/image/upload/.../logo.png`) **or** any direct
  image URL ending in a supported extension.

## 2. Validation (client-side)

```ts
const ALLOWED = ['png', 'jpg', 'jpeg', 'webp'];

async function validateLogoUrl(url: string): Promise<{ ok: boolean; reason?: string }> {
  // 1. structural
  let u: URL;
  try { u = new URL(url); } catch { return { ok: false, reason: 'invalid_url' }; }
  if (u.protocol !== 'https:') return { ok: false, reason: 'must_be_https' };

  // 2. extension / cloudinary host
  const ext = u.pathname.split('.').pop()?.toLowerCase();
  const isCloudinary = u.hostname.endsWith('res.cloudinary.com');
  if (!isCloudinary && (!ext || !ALLOWED.includes(ext)))
    return { ok: false, reason: 'unsupported_format' };

  // 3. actually loads as an image (and dimensions sane)
  return await new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(
      img.naturalWidth > 0 ? { ok: true } : { ok: false, reason: 'empty_image' });
    img.onerror = () => resolve({ ok: false, reason: 'load_failed' });
    img.src = url;
  });
}
```

- Show inline status (✓ valid / ✗ reason) in the UrlField as the user types (debounced).
- Block generation/branding from proceeding with an invalid logo; allow "continue without logo".

## 3. Cloudinary transforms (optional nicety)
If a Cloudinary URL is detected, we can inject transforms for crisp print output without re-uploading, e.g.
insert `f_auto,q_auto,w_600` into the `/upload/` segment to normalize size/format. Never required.

## 4. Placement
| Location | Size guidance |
|----------|---------------|
| Cover | prominent, centered/top, ≤ 25% width |
| Running header | small, ~1 cm height |
| Footer | small, near page number, optional |
| Back cover | medium, with tagline |

Naskah PDFs: logo in header/footer only. Ebook: all four placements.

## 5. Fallbacks
- Invalid/missing logo → render without it (no broken image); branded areas adjust layout gracefully.
- Optional: cache validated logo into Supabase `logos` bucket for reliability in server-side PDF render
  (Pro), so the microservice doesn't depend on the external host.

## 6. Security
- Enforce **https** only; image loaded with `crossOrigin` to avoid tainting canvas (needed if drawn for PDF).
- CSP `img-src` must allow `res.cloudinary.com` and `https:` images ([17](17-security-checklist.md)).
- No SSRF risk client-side; if the Pro microservice fetches the logo, validate host + content-type + size there.
