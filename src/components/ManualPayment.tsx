import { useState } from 'react';
import { useToast } from '@/components/ui';
import { PRO_PRICE, PRO_PRICE_LABEL } from '@/lib/data/billing';
import { PAYMENT, hasBank } from '@/lib/payment';
import { waLink } from '@/lib/support';

/** Bank transfer / QR instructions. Access is activated by an admin after the proof is checked. */
export default function ManualPayment({ name, email }: { name?: string; email: string }) {
  const push = useToast((s) => s.push);
  const [qrFailed, setQrFailed] = useState(false);
  const showQr = !qrFailed;
  const ready = hasBank || showQr;

  async function copy(text: string, label: string) {
    try { await navigator.clipboard.writeText(text); push(`${label} disalin.`, 'success'); }
    catch { push('Gagal menyalin. Salin manual, ya.', 'error'); }
  }

  const who = name ? `*${name}* (${email})` : `*${email}*`;
  const message = ready
    ? `Halo Admin Naskah AI, saya ${who} sudah membayar Akses Pro (Lifetime) ${PRO_PRICE_LABEL}.\nBukti pembayaran saya lampirkan setelah pesan ini. Mohon akun saya diaktifkan.`
    : `Halo Admin Naskah AI, saya ${who} ingin membeli Akses Pro (Lifetime) ${PRO_PRICE_LABEL}. Mohon info cara pembayarannya.`;

  return (
    <div className="col" style={{ gap: 'var(--s-4)' }}>
      <div className="row between wrap" style={{ gap: 8 }}>
        <div>
          <div className="small muted">Jumlah yang dibayar</div>
          <strong style={{ fontSize: 22 }}>{PRO_PRICE_LABEL}</strong>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => copy(String(PRO_PRICE), 'Jumlah')}>Salin jumlah</button>
      </div>

      {hasBank && (
        <div className="card card-pad col" style={{ gap: 6 }}>
          <strong>Transfer bank</strong>
          <div className="small muted">{PAYMENT.bank}</div>
          <div className="row between wrap" style={{ gap: 8 }}>
            <strong style={{ fontSize: 20, wordBreak: 'break-all' }}>{PAYMENT.accountNumber}</strong>
            <button className="btn btn-ghost btn-sm" onClick={() => copy(PAYMENT.accountNumber.replace(/\D/g, ''), 'Nomor rekening')}>Salin nomor</button>
          </div>
          <div className="small">a.n. {PAYMENT.accountName}</div>
        </div>
      )}

      {showQr && (
        <div className="card card-pad col center" style={{ gap: 8 }}>
          <strong>{hasBank ? 'Atau bayar dengan QRIS' : 'Bayar dengan QRIS'}</strong>
          <img src={PAYMENT.qrUrl} alt={`Kode QRIS atas nama ${PAYMENT.qrName}`} onError={() => setQrFailed(true)}
            style={{ width: '100%', maxWidth: 280, height: 'auto', margin: '0 auto', background: '#fff', borderRadius: 8 }} />
          <div className="small">a.n. {PAYMENT.qrName}</div>
          <div className="small muted">Masukkan jumlah {PRO_PRICE_LABEL}. Pastikan nama penerima di aplikasi pembayaranmu sama.</div>
          <a href={PAYMENT.qrFile} download="QRIS Naskah AI.png" className="btn btn-ghost btn-sm">Simpan gambar QRIS</a>
        </div>
      )}

      {!ready && (
        <div className="card card-pad small">Minta info pembayaran ke admin lewat tombol WhatsApp di bawah.</div>
      )}

      <a href={waLink(message)} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-block">
        {ready ? 'Saya sudah bayar, kirim bukti via WhatsApp' : 'Hubungi admin via WhatsApp'}
      </a>
      <p className="small muted center" style={{ margin: 0 }}>
        Akses dibuka setelah admin memeriksa pembayaranmu, jadi tidak langsung otomatis.
      </p>
    </div>
  );
}
