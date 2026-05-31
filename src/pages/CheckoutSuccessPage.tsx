import { Link } from 'react-router-dom';
import { waLink } from '@/lib/support';

function buyerConfirmLink(): string {
  let name = '', email = '';
  try {
    const raw = localStorage.getItem('naskah.lastCheckout');
    if (raw) { const o = JSON.parse(raw); name = o.name || ''; email = o.email || ''; }
  } catch { /* ignore */ }
  const msg = `Halo Admin Naskah AI 👋\n\nSaya *${name || '(nama)'}* (${email || '(email)'}) sudah menyelesaikan pembayaran Akses Pro (Lifetime).\nMohon dibantu konfirmasi & aktivasi akun saya 🙏\n\nTerima kasih!`;
  return waLink(msg);
}

export default function CheckoutSuccessPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 'var(--s-5)', background: 'var(--bg-subtle)' }}>
      <div className="card card-pad col center" style={{ width: '100%', maxWidth: 460, gap: 'var(--s-3)' }}>
        <div style={{ fontSize: 44 }}>🎉</div>
        <h2 style={{ margin: 0 }}>Pembayaran Berhasil!</h2>
        <p className="muted" style={{ margin: 0 }}>
          Akun kamu sudah aktif (Pro Lifetime). Kami mengirim tautan <strong>Set Password & Masuk</strong> ke
          emailmu — cek inbox (dan folder spam).
        </p>

        <a href={buyerConfirmLink()} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-block" style={{ background: '#25D366', borderColor: '#25D366' }}>
          💬 Konfirmasi via WhatsApp
        </a>

        <div className="card card-pad small" style={{ textAlign: 'left', width: '100%' }}>
          <strong>Cara masuk:</strong>
          <ol style={{ margin: '8px 0 0', paddingLeft: 18 }}>
            <li>Buka email dari Naskah AI → klik <strong>Set Password & Masuk</strong>, atau</li>
            <li>Login pakai <strong>Google</strong> dengan email yang sama saat bayar.</li>
          </ol>
        </div>
        <Link to="/auth" className="btn btn-ghost btn-block">Ke Halaman Masuk</Link>
        <p className="small muted" style={{ margin: 0 }}>
          Belum dapat email? Klik tombol WhatsApp di atas untuk konfirmasi manual ke admin.
        </p>
      </div>
    </div>
  );
}
