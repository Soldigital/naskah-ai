# Naskah AI & Ebook Generator

AI content studio untuk membuat **naskah profesional** dan **ebook**, lengkap dengan **teleprompter**
dan export PDF/TXT. Menggunakan model **BYOK** (Bring Your Own Key) — API key disimpan di browser saja.

> 📘 Blueprint produk lengkap (PRD, BRD, arsitektur, roadmap) ada di folder [`docs/`](docs/README.md).

## Status

| Fase | Status |
|------|--------|
| Fase 0 — Foundation (scaffold, design system, BYOK adapter, routing) | ✅ |
| Fase 1 — Naskah MVP (generator + 5 output + teleprompter + export TXT/PDF + riwayat) | ✅ |
| Fase 2 — Ebook engine (6-stage, ilustrasi, PDF A4/A5 premium) | 🚧 berikutnya |
| Fase 3 — Auth Supabase + Subscription/Quota + payments | ⏳ |

## Tech stack

React + TypeScript + Vite · Zustand · React Router · Supabase (opsional) · Netlify.
AI adapter terpadu untuk **Gemini, OpenAI, Claude, OpenRouter** (streaming, client-side).

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
```

Build & cek tipe:
```bash
npm run typecheck
npm run build      # output ke dist/
npm run preview
```

## Cara pakai

1. Buka app → **Pengaturan** → pilih provider → tempel **API key** kamu (disimpan di perangkat ini saja).
2. **Naskah AI** → pilih jenis (atau `Other`) → isi brief → **Generate** → muncul 5 variasi output.
3. Kirim ke **Teleprompter**, atau **export TXT/PDF**. Semua tersimpan otomatis ke **Riwayat**.

## Konfigurasi (opsional)

Salin `.env.example` → `.env` dan isi `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` untuk mengaktifkan
login & sinkronisasi cloud. Tanpa ini, app berjalan **local-first** (key + riwayat di browser).

> ⚠️ API key AI **tidak pernah** diletakkan di `.env` — selalu dimasukkan user di dalam app (BYOK).
> Lihat [`docs/17-security-checklist.md`](docs/17-security-checklist.md).

## Struktur

```
src/
  lib/ai/          # BYOK adapter + 4 provider + keystore
  lib/export/      # TXT + client-side PDF (print)
  features/        # naskah · teleprompter · history · settings · ebook
  store/           # zustand: settings, history, prompter
  components/      # Layout (app shell) + UI primitives
  pages/           # Landing + Dashboard
docs/              # blueprint lengkap (20 dokumen + audit)
```
