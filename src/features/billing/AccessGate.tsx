import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSession } from '@/store/session';
import { useSubscription } from '@/store/subscription';
import { useDocuments } from '@/store/documents';
import { useEbooks } from '@/store/ebooks';
import { useToast } from '@/components/ui';
import { isAdminEmail } from '@/lib/admin';
import { createInvoice, simulatePro, PRO_PRICE_LABEL, PRO_NORMAL_LABEL } from '@/lib/data/billing';

const BENEFITS = [
  'Akses penuh: generate naskah & ebook tanpa batas',
  'Ebook dengan ilustrasi otomatis + export PDF/Word tanpa watermark',
  'Teleprompter, template premium, share link & email',
  'Sekali bayar — berlaku selamanya (Lifetime)',
];

/** Full-screen buy wall shown to authenticated but unpaid users. */
export default function AccessGate() {
  const { user, signOut } = useSession();
  const { refresh } = useSubscription();
  const push = useToast((s) => s.push);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [busy, setBusy] = useState<'buy' | 'sim' | 'check' | null>(null);
  const admin = isAdminEmail(user?.email);

  // Returning from Xendit checkout → refresh entitlement (webhook may have granted Pro).
  useEffect(() => {
    if (params.get('status') === 'success') {
      push('Pembayaran diterima — memuat akses…', 'success');
      refresh();
      const t = setTimeout(() => refresh(), 2500);
      setParams({}, { replace: true });
      return () => clearTimeout(t);
    }
    if (params.get('status') === 'failed') {
      push('Pembayaran dibatalkan / gagal.', 'error');
      setParams({}, { replace: true });
    }
  }, [params, refresh, push, setParams]);

  async function buy() {
    setBusy('buy');
    try {
      const { invoice_url } = await createInvoice();
      window.location.href = invoice_url;
    } catch (e) {
      push((e as Error).message, 'error');
      setBusy(null);
    }
  }
  async function check() {
    setBusy('check');
    try { await refresh(); push('Status diperbarui. Jika sudah bayar, halaman akan terbuka.', 'default'); }
    finally { setBusy(null); }
  }
  async function sim() {
    setBusy('sim');
    try { await simulatePro(); await refresh(); push('Akses aktif! 🎉', 'success'); }
    catch (e) { push((e as Error).message, 'error'); }
    finally { setBusy(null); }
  }
  async function logout() {
    await signOut();
    useDocuments.getState().reset();
    useSubscription.getState().reset();
    useEbooks.getState().reset();
    navigate('/auth', { replace: true });
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 'var(--s-5)', background: 'var(--bg-subtle)' }}>
      <div className="card card-pad col" style={{ width: '100%', maxWidth: 480, gap: 'var(--s-4)' }}>
        <div className="center">
          <div style={{ fontSize: 40 }}>🔒</div>
          <h2 style={{ margin: '4px 0' }}>Akses Khusus Member</h2>
          <p className="muted" style={{ margin: 0 }}>
            Aplikasi ini hanya untuk member berbayar. Selesaikan pembelian untuk membuka akses penuh.
          </p>
        </div>

        <div className="card card-pad" style={{ borderColor: 'var(--color-primary)', borderWidth: 2 }}>
          <span className="badge badge-pro">Pro · Lifetime</span>
          <div style={{ marginTop: 8 }}>
            <span className="muted" style={{ textDecoration: 'line-through' }}>{PRO_NORMAL_LABEL}</span>{' '}
            <strong style={{ fontSize: 24 }}>{PRO_PRICE_LABEL}</strong>
            <span className="badge badge-pro" style={{ marginLeft: 6 }}>PROMO</span>
            <div className="small muted">sekali bayar · berlaku selamanya</div>
          </div>
          <ul className="prose small" style={{ marginTop: 10 }}>{BENEFITS.map((b) => <li key={b}>{b}</li>)}</ul>
          <button className="btn btn-primary btn-block" onClick={buy} disabled={busy !== null}>
            {busy === 'buy' ? 'Membuka pembayaran…' : `Beli Akses (Lifetime) — ${PRO_PRICE_LABEL}`}
          </button>
          <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={check} disabled={busy !== null}>
            {busy === 'check' ? 'Memeriksa…' : 'Saya sudah bayar — Cek status'}
          </button>
          {admin && (
            <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={sim} disabled={busy !== null}>
              {busy === 'sim' ? 'Memproses…' : '🧪 Aktifkan (admin/testing)'}
            </button>
          )}
        </div>

        <div className="row between small">
          <a href="https://t.me/NaskahAI" target="_blank" rel="noopener noreferrer">💬 Butuh bantuan? Telegram</a>
          <button className="linkbtn" onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}>
            Keluar
          </button>
        </div>
        {user?.email && <p className="small muted center" style={{ margin: 0 }}>Masuk sebagai {user.email}</p>}
      </div>
    </div>
  );
}
