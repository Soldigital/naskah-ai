import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Field, useToast } from '@/components/ui';
import { createCheckout, PRO_PRICE_LABEL, PRO_NORMAL_LABEL } from '@/lib/data/billing';

const BENEFITS = [
  'Generate naskah & ebook tanpa batas',
  'Ebook dengan ilustrasi otomatis + export PDF/Word tanpa watermark',
  'Teleprompter, template premium, share link & email',
  'Sekali bayar — berlaku selamanya (Lifetime)',
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutPage() {
  const push = useToast((s) => s.push);
  const [params] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);

  async function pay() {
    if (!name.trim()) { push('Masukkan nama kamu.', 'error'); return; }
    if (!EMAIL.test(email.trim())) { push('Masukkan email yang valid.', 'error'); return; }
    if (whatsapp.replace(/\D/g, '').length < 9) { push('Masukkan nomor WhatsApp yang valid.', 'error'); return; }
    setBusy(true);
    try {
      // Stash buyer info so the success page can prefill the WhatsApp confirm message.
      try { localStorage.setItem('naskah.lastCheckout', JSON.stringify({ name: name.trim(), email: email.trim(), whatsapp: whatsapp.trim() })); } catch { /* ignore */ }
      const { invoice_url } = await createCheckout({ name: name.trim(), email: email.trim(), whatsapp: whatsapp.trim() });
      window.location.href = invoice_url;
    } catch (e) {
      push((e as Error).message, 'error');
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-subtle)' }}>
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="container row between" style={{ padding: '14px var(--s-5)' }}>
          <Link to="/" className="row" style={{ color: 'var(--text)', textDecoration: 'none' }}>
            <span style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--color-primary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>N</span>
            <strong style={{ fontFamily: 'var(--font-heading-modern)' }}>Naskah AI</strong>
          </Link>
          <Link to="/app" className="btn btn-ghost btn-sm">Sudah punya akun? Masuk</Link>
        </div>
      </header>

      <div style={{ display: 'grid', placeItems: 'center', padding: 'var(--s-6) var(--s-5)' }}>
        <div className="card card-pad col" style={{ width: '100%', maxWidth: 460, gap: 'var(--s-4)' }}>
          <div className="center">
            <span className="badge badge-pro">Pro · Lifetime</span>
            <h2 style={{ margin: '8px 0 0' }}>Beli Akses Naskah AI</h2>
            <div style={{ marginTop: 6 }}>
              <span className="muted" style={{ textDecoration: 'line-through' }}>{PRO_NORMAL_LABEL}</span>{' '}
              <strong style={{ fontSize: 26 }}>{PRO_PRICE_LABEL}</strong>
              <span className="badge badge-pro" style={{ marginLeft: 6 }}>PROMO</span>
            </div>
            <div className="small muted">sekali bayar · berlaku selamanya</div>
          </div>

          <ul className="prose small" style={{ margin: 0 }}>{BENEFITS.map((b) => <li key={b}>{b}</li>)}</ul>

          {params.get('status') === 'failed' && (
            <div className="card card-pad small" style={{ color: 'var(--color-danger)', padding: 10 }}>
              Pembayaran dibatalkan / gagal. Silakan coba lagi.
            </div>
          )}

          <Field label="Nama Lengkap">
            <input className="input" type="text" value={name} autoComplete="name"
              onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" />
          </Field>

          <Field label="Email kamu" hint="Email ini akan menjadi akunmu. Tautan masuk dikirim ke sini setelah bayar.">
            <input className="input" type="email" value={email} autoComplete="email"
              onChange={(e) => setEmail(e.target.value)} placeholder="kamu@email.com" />
          </Field>

          <Field label="Nomor WhatsApp" hint="Untuk konfirmasi & bantuan. Contoh: 0812xxxx atau +62812xxxx.">
            <input className="input" type="tel" value={whatsapp} autoComplete="tel"
              onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812xxxxxxxx" />
          </Field>

          <button className="btn btn-primary btn-block" onClick={pay} disabled={busy}>
            {busy ? 'Membuka pembayaran…' : `Bayar via Xendit — ${PRO_PRICE_LABEL}`}
          </button>

          <p className="small muted center" style={{ margin: 0 }}>
            Pembayaran aman via Xendit. Setelah bayar, cek email untuk tautan <strong>Set Password & Masuk</strong>
            {' '}(atau login Google dengan email yang sama).
          </p>
          <p className="small center" style={{ margin: 0 }}>
            <a href="https://t.me/NaskahAI" target="_blank" rel="noopener noreferrer">💬 Butuh bantuan? Telegram</a>
          </p>
        </div>
      </div>
    </div>
  );
}
