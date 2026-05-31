# Deploy — Naskah AI (GitHub + Netlify)

## 1. Push ke GitHub
Repo git lokal sudah disiapkan (lihat commit pertama). Buat repo kosong di GitHub lalu:

```bash
git remote add origin https://github.com/<user>/<repo>.git
git branch -M main
git push -u origin main
```

> `.env` TIDAK ikut ter-push (gitignored). Itu disengaja — secret diisi di Netlify.

## 2. Connect ke Netlify
1. app.netlify.com → **Add new site → Import an existing project → GitHub** → pilih repo.
2. Build settings (terbaca otomatis dari `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
   - Node: 20 (dari `netlify.toml` / `.nvmrc`)
3. **Deploy site**. URL sementara `https://<nama>.netlify.app` (custom domain di langkah 4).

## 3. Set Environment Variables di Netlify
Site settings → **Environment variables** → tambahkan semua (lihat `.env.example`). Nilai asli ambil dari `.env` lokal Anda:

| Variable | Catatan |
|---|---|
| `VITE_SUPABASE_URL` | |
| `VITE_SUPABASE_ANON_KEY` | |
| `VITE_ADMIN_WHATSAPP` | 6285792456460 |
| `SUPABASE_SERVICE_ROLE_KEY` | rahasia |
| `XENDIT_SECRET_KEY` | rahasia |
| `XENDIT_CALLBACK_TOKEN` | |
| `ALLOW_PRO_SIMULATION` | **false** (produksi) |
| `PEXELS_API_KEY` / `PIXABAY_API_KEY` | |
| `RESEND_API_KEY` / `EMAIL_FROM` | |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | notif order |
| `CALLMEBOT_PHONE` / `CALLMEBOT_APIKEY` | opsional |

Setelah set env → **Deploys → Trigger deploy → Clear cache and deploy site**.

## 3b. Custom domain `naskahai.nusantaracreative.com`
Netlify → Site → **Domain management → Add a domain** → `naskahai.nusantaracreative.com`.
Di DNS `nusantaracreative.com`, tambahkan **CNAME**: `naskahai` → `<nama>.netlify.app`
(atau ikuti nilai yang Netlify tampilkan). Tunggu SSL (Let's Encrypt) aktif otomatis.

## 4. Konfigurasi layanan eksternal (pakai domain `https://naskahai.nusantaracreative.com`)
- **Supabase → Authentication → URL Configuration**
  - Site URL: `https://naskahai.nusantaracreative.com`
  - Redirect URLs: `https://naskahai.nusantaracreative.com/auth`, `https://naskahai.nusantaracreative.com/checkout/success`
- **Google Cloud OAuth** → Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback` (sudah ada)
- **Xendit → Settings → Webhooks** (Invoices/Invoice paid):
  - URL: `https://naskahai.nusantaracreative.com/.netlify/functions/xendit-webhook`
  - Verification token = `XENDIT_CALLBACK_TOKEN`
- **Resend**: verifikasi domain pengirim agar email "Set Password & Masuk" terkirim ke sembarang alamat.

## 5. Smoke test produksi
1. Buka landing → **Beli Akses** → `/checkout` → isi Nama/Email/WA → redirect invoice Xendit.
2. Bayar (sandbox) → cek: notif Telegram masuk + email akses diterima + akun jadi Pro.
3. Login (email link / Google email sama) → masuk app (lewat paywall).
4. Login admin → menu 🛠️ Admin tampil; bisa Aktifkan/Cabut.
5. Video tutorial & demo tampil (CSP sudah mengizinkan YouTube).
6. Pastikan `ALLOW_PRO_SIMULATION=false` → tombol simulasi tidak meng-grant ke non-admin.
