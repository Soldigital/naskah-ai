import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/store/session';
import { useSubscription } from '@/store/subscription';
import { useDocuments } from '@/store/documents';
import { useEbooks } from '@/store/ebooks';
import { useToast } from '@/components/ui';
import { isAdminEmail } from '@/lib/admin';
import ManualPayment from '@/components/ManualPayment';
import { simulatePro, PRO_PRICE_LABEL, PRO_NORMAL_LABEL } from '@/lib/data/billing';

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
  const [busy, setBusy] = useState<'sim' | 'check' | null>(null);
  const admin = isAdminEmail(user?.email);

  async function check() {
    setBusy('check');
    try { await refresh(); push('Status diperbarui. Halaman terbuka setelah admin mengaktifkan akunmu.', 'default'); }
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
          <div style={{ margin: '14px 0' }}><ManualPayment email={user?.email || ''} /></div>
          <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={check} disabled={busy !== null}>
            {busy === 'check' ? 'Memeriksa…' : 'Cek status akses'}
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
