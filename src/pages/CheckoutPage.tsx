import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Field, useToast } from '@/components/ui';
import ManualPayment from '@/components/ManualPayment';
import { PRO_PRICE_LABEL, PRO_NORMAL_LABEL } from '@/lib/data/billing';

const BENEFITS = [
  'Generate naskah & ebook tanpa batas',
  'Ebook dengan ilustrasi otomatis + export PDF/Word tanpa watermark',
  'Teleprompter, template premium, share link & email',
  'Sekali bayar — berlaku selamanya (Lifetime)',
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutPage() {
  const push = useToast((s) => s.push);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'form' | 'pay'>('form');

  // Jendela chat menutupi formulir dan nomor rekening, jadi disembunyikan selama di halaman ini.
  useEffect(() => {
    document.body.classList.add('hide-chat');
    return () => document.body.classList.remove('hide-chat');
  }, []);

  function next() {
    if (!name.trim()) { push('Masukkan nama kamu.', 'error'); return; }
    if (!EMAIL.test(email.trim())) { push('Masukkan email yang valid.', 'error'); return; }
    setStep('pay');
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

          {step === 'form' ? (<>
          <Field label="Nama Lengkap">
            <input className="input" type="text" value={name} autoComplete="name"
              onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" />
          </Field>

          <Field label="Email kamu" hint="Pakai email ini untuk akunmu. Akses Pro diaktifkan untuk email ini.">
            <input className="input" type="email" value={email} autoComplete="email"
              onChange={(e) => setEmail(e.target.value)} placeholder="kamu@email.com" />
          </Field>

          <button className="btn btn-primary btn-block" onClick={next}>Lanjut ke Pembayaran</button>
          </>) : (<>
            <ManualPayment name={name.trim()} email={email.trim()} />
            <div className="card card-pad small">
              <strong>Sambil menunggu:</strong> <Link to="/auth">daftar akun</Link> dengan email <strong>{email.trim()}</strong>,
              supaya admin bisa langsung mengaktifkannya.
            </div>
            <button className="btn btn-ghost btn-block" onClick={() => setStep('form')}>Ubah data</button>
          </>)}

          <p className="small center" style={{ margin: 0 }}>
            <a href="https://t.me/NaskahAI" target="_blank" rel="noopener noreferrer">💬 Butuh bantuan? Telegram</a>
          </p>
        </div>
      </div>
    </div>
  );
}
