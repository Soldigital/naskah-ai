import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSubscription } from '@/store/subscription';
import { useToast } from '@/components/ui';
import { createInvoice, simulatePro, PRO_PRICE_LABEL, PRO_NORMAL_LABEL } from '@/lib/data/billing';
import { referralLink, getReferralCount } from '@/lib/data/referral';

const PRO_BENEFITS = [
  'Generate naskah & ebook tanpa batas',
  'Ebook dengan ilustrasi gambar otomatis',
  'Export PDF tanpa watermark / branding + HTML',
  'Teleprompter & semua template premium',
  'Berlaku selamanya — sekali bayar (Lifetime)',
];

export default function ProPage() {
  const { isPro, refresh } = useSubscription();
  const push = useToast((s) => s.push);
  const [params, setParams] = useSearchParams();
  const [busy, setBusy] = useState<'xendit' | 'sim' | null>(null);

  useEffect(() => { refresh(); }, [refresh]);

  // Returning from Xendit checkout
  useEffect(() => {
    const status = params.get('status');
    if (!status) return;
    if (status === 'success') {
      push('Pembayaran diterima — memuat status Pro…', 'success');
      refresh();
      const t = setTimeout(() => refresh(), 2500);
      setParams({}, { replace: true });
      return () => clearTimeout(t);
    }
    if (status === 'failed') push('Pembayaran dibatalkan / gagal.', 'error');
    setParams({}, { replace: true });
  }, [params, refresh, push, setParams]);

  async function payXendit() {
    setBusy('xendit');
    try {
      const { invoice_url } = await createInvoice();
      window.location.href = invoice_url;
    } catch (e) {
      push((e as Error).message, 'error');
      setBusy(null);
    }
  }

  async function simulate() {
    setBusy('sim');
    try {
      await simulatePro();
      await refresh();
      push('🎉 Berhasil upgrade ke Pro!', 'success');
    } catch (e) {
      push((e as Error).message, 'error');
    } finally {
      setBusy(null);
    }
  }

  if (isPro) {
    return (
      <div className="col" style={{ gap: 'var(--s-5)', maxWidth: 640 }}>
        <div className="card card-pad center" style={{ background: 'linear-gradient(135deg,#4f46e5,#06b6d4)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: 44 }}>🎉</div>
          <h1 style={{ color: '#fff' }}>Terima kasih telah upgrade ke Pro!</h1>
          <p style={{ opacity: .9 }}>Akun kamu sekarang Pro (Lifetime). Semua fitur premium aktif.</p>
        </div>
        <div className="card card-pad">
          <h3>Fitur Pro kamu</h3>
          <ul className="prose">{PRO_BENEFITS.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
        <ReferralCard />
      </div>
    );
  }

  return (
    <div className="col" style={{ gap: 'var(--s-5)', maxWidth: 720 }}>
      <div>
        <h1>Upgrade ke Pro</h1>
        <p className="muted">Sekali bayar, berlaku selamanya. Tanpa langganan bulanan.</p>
      </div>

      <div className="pricing-grid">
        <div className="card card-pad" style={{ borderColor: 'var(--color-primary)', borderWidth: 2, position: 'relative' }}>
          <span className="badge badge-pro">Pro · Lifetime</span>
          <div style={{ marginTop: 10 }}>
            <span className="muted" style={{ textDecoration: 'line-through', fontSize: 16 }}>{PRO_NORMAL_LABEL}</span>
            <h2 style={{ margin: '2px 0 0' }}>
              {PRO_PRICE_LABEL} <span className="badge badge-pro" style={{ verticalAlign: 'middle' }}>PROMO</span>
            </h2>
            <div className="small muted">sekali bayar · selamanya</div>
          </div>
          <ul className="prose small" style={{ marginTop: 12 }}>{PRO_BENEFITS.map((b) => <li key={b}>{b}</li>)}</ul>
          <button className="btn btn-primary btn-block" onClick={payXendit} disabled={busy !== null}>
            {busy === 'xendit' ? 'Membuka pembayaran…' : `Upgrade via Xendit — ${PRO_PRICE_LABEL}`}
          </button>
          <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={simulate} disabled={busy !== null}>
            {busy === 'sim' ? 'Memproses…' : '🧪 Simulasikan pembayaran berhasil (testing)'}
          </button>
          <p className="small muted" style={{ marginTop: 8, marginBottom: 0 }}>
            Pembayaran via Xendit Sandbox. Tombol simulasi untuk uji coba tanpa bayar.
          </p>
        </div>
      </div>

      <ReferralCard />

      <style>{`
        .pricing-grid { display: grid; grid-template-columns: 1fr; gap: var(--s-4); max-width: 460px; }
      `}</style>
    </div>
  );
}

function ReferralCard() {
  const push = useToast((s) => s.push);
  const [count, setCount] = useState(0);
  const link = referralLink();

  useEffect(() => { getReferralCount().then(setCount).catch(() => {}); }, []);

  if (!link) return null;
  return (
    <div className="card card-pad col" style={{ maxWidth: 560 }}>
      <h3 style={{ margin: 0 }}>🎁 Ajak teman</h3>
      <p className="small muted" style={{ margin: 0 }}>
        Bagikan tautan ini. Teman yang daftar lewat tautanmu akan tercatat sebagai undanganmu.
      </p>
      <div className="row" style={{ gap: 8 }}>
        <input className="input grow" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
        <button className="btn btn-primary btn-sm" onClick={async () => {
          await navigator.clipboard.writeText(link).catch(() => {});
          push('Tautan referral disalin.', 'success');
        }}>Salin</button>
      </div>
      <div className="small muted">Teman diundang: <strong>{count}</strong></div>
    </div>
  );
}
