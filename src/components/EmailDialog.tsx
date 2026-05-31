import { useState } from 'react';
import { useSession } from '@/store/session';
import { useToast } from '@/components/ui';
import { sendDocument, type SendFormat } from '@/lib/data/email';
import type { FontPairing } from '@/lib/export/pdf';

export interface EmailDoc {
  title: string;
  markdown: string;
  pairing?: FontPairing;
  author?: string;
}

export default function EmailDialog({ doc, onClose }: { doc: EmailDoc; onClose: () => void }) {
  const userEmail = useSession((s) => s.user?.email ?? '');
  const push = useToast((s) => s.push);
  const [to, setTo] = useState(userEmail);
  const [format, setFormat] = useState<SendFormat>('pdf');
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!to.trim()) { push('Isi email tujuan.', 'error'); return; }
    setBusy(true);
    try {
      await sendDocument({ ...doc, to: to.trim(), format });
      push('Email terkirim 📧', 'success');
      onClose();
    } catch (e) {
      push((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 100, display: 'grid', placeItems: 'center', padding: 16 }}>
      <div className="card card-pad col" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 420, gap: 14 }}>
        <div className="row between"><h3 style={{ margin: 0 }}>Kirim ke Email</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button></div>
        <p className="small muted" style={{ margin: 0 }}>“{doc.title}” dikirim sebagai lampiran.</p>
        <div className="field" style={{ margin: 0 }}>
          <label>Email tujuan</label>
          <input className="input" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="kamu@email.com" />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Format</label>
          <div className="row">
            <button className={`chip ${format === 'pdf' ? 'active' : ''}`} onClick={() => setFormat('pdf')}>PDF</button>
            <button className={`chip ${format === 'docx' ? 'active' : ''}`} onClick={() => setFormat('docx')}>Word (DOCX)</button>
          </div>
        </div>
        <button className="btn btn-primary btn-block" onClick={send} disabled={busy}>
          {busy ? 'Mengirim…' : '📧 Kirim'}
        </button>
      </div>
    </div>
  );
}
