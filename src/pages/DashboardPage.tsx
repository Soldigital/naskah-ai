import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDocuments } from '@/store/documents';
import { useEbooks } from '@/store/ebooks';
import { useSettings } from '@/store/settings';
import { useSubscription } from '@/store/subscription';
import { hasKey } from '@/lib/ai/keystore';

export default function DashboardPage() {
  const { items, load } = useDocuments();
  const { items: ebooks, load: loadEbooks } = useEbooks();
  const { provider } = useSettings();
  const isPro = useSubscription((s) => s.isPro);
  const keyReady = hasKey(provider);

  useEffect(() => { load(); loadEbooks(); }, [load, loadEbooks]);

  return (
    <div className="col" style={{ gap: 'var(--s-5)' }}>
      <div>
        <h1>Dashboard</h1>
        <p className="muted">Selamat datang 👋 Ayo buat naskah atau ebook baru.</p>
      </div>

      {!isPro && (
        <div className="card card-pad" style={{ borderColor: 'var(--color-primary)' }}>
          <div className="row between wrap">
            <div>
              <strong>⭐ Akun kamu belum Pro</strong>
              <p className="small muted" style={{ margin: 0 }}>Fitur generate naskah & ebook khusus Pro (sekali bayar, selamanya). Upgrade untuk mulai.</p>
            </div>
            <Link to="/app/pro" className="btn btn-primary btn-sm">Upgrade ke Pro</Link>
          </div>
        </div>
      )}

      {!keyReady && (
        <div className="card card-pad" style={{ borderColor: 'var(--color-warning)' }}>
          <div className="row between wrap">
            <div>
              <strong>API key belum diatur</strong>
              <p className="small muted" style={{ margin: 0 }}>Atur API key (BYOK) dulu agar bisa generate. Tersimpan di perangkat ini saja.</p>
            </div>
            <Link to="/app/pengaturan" className="btn btn-primary btn-sm">Atur API Key</Link>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 'var(--s-3)' }}>
        <Stat label="Status akun" value={isPro ? 'Pro' : 'Belum Pro'} hint={isPro ? 'Lifetime' : undefined} />
        <Stat label="Total naskah" value={String(items.length)} />
        <Stat label="Total ebook" value={String(ebooks.length)} />
        <Stat label="Provider aktif" value={provider} />
      </div>

      <div>
        <h3>Aksi cepat</h3>
        <div className="row wrap">
          <Link to="/app/naskah" className="btn btn-primary">✍️ Naskah Baru</Link>
          <Link to="/app/ebook" className="btn btn-ghost">📘 Ebook Baru</Link>
          <Link to="/app/teleprompter" className="btn btn-ghost">🎬 Teleprompter</Link>
        </div>
      </div>

      <div>
        <h3>Terbaru</h3>
        {items.length === 0 ? (
          <div className="card card-pad muted small">Belum ada riwayat. Buat naskah pertamamu!</div>
        ) : (
          <div className="col">
            {items.slice(0, 5).map((i) => (
              <Link key={i.id} to="/app/riwayat" className="card card-pad row between" style={{ textDecoration: 'none', color: 'var(--text)' }}>
                <div>
                  <strong>{i.title}</strong>
                  <div className="small muted">{i.type} · {new Date(i.createdAt).toLocaleString('id-ID')}</div>
                </div>
                <span>›</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card card-pad">
      <div className="small muted">{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, textTransform: 'capitalize' }}>{value}</div>
      {hint && <div className="small muted">{hint}</div>}
    </div>
  );
}
