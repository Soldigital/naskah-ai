import { useCallback, useEffect, useState } from 'react';
import { EmptyState, Spinner, useToast } from '@/components/ui';
import { listMyShares, revokeShare, type MyShare } from '@/lib/data/share';

const shareUrl = (slug: string) => `${location.origin}/s/${slug}`;

/** Links the user has shared, each with a button to revoke it. */
export default function ShareLinks() {
  const push = useToast((s) => s.push);
  const [items, setItems] = useState<MyShare[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError('');
    try { setItems(await listMyShares()); } catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function copy(slug: string) {
    try { await navigator.clipboard.writeText(shareUrl(slug)); push('Tautan disalin.', 'success'); }
    catch { push('Gagal menyalin. Buka tautannya, lalu salin dari bilah alamat.', 'error'); }
  }

  async function revoke(item: MyShare) {
    const title = item.title || 'Tanpa Judul';
    if (!confirm(`Cabut tautan "${title}"?\n\nTautan ini tidak akan bisa dibuka lagi dan tidak bisa dipulihkan. Isi aslinya di Riwayat tidak terhapus.`)) return;
    setBusy(item.slug);
    try {
      await revokeShare(item.slug);
      setItems((list) => list?.filter((i) => i.slug !== item.slug) ?? null);
      push('Tautan dicabut.', 'success');
    } catch (e) {
      push('Gagal mencabut: ' + (e as Error).message, 'error');
    } finally {
      setBusy(null);
    }
  }

  if (error) return (
    <div className="card card-pad row between wrap" style={{ gap: 8 }}>
      <span className="small" style={{ color: 'var(--color-danger)' }}>Gagal memuat: {error}</span>
      <button className="btn btn-sm" onClick={load}>Coba lagi</button>
    </div>
  );
  if (!items) return <div className="card card-pad"><Spinner label="Memuat…" /></div>;
  if (items.length === 0) return <EmptyState title="Belum ada tautan berbagi" sub="Tautan yang kamu buat lewat tombol Bagikan muncul di sini." />;

  return (
    <div className="col">
      <p className="small muted" style={{ margin: 0 }}>Siapa pun yang punya tautan bisa membaca isinya. Cabut tautan yang sudah tidak diperlukan.</p>
      {items.map((i) => (
        <div key={i.slug} className="card card-pad row between wrap" style={{ gap: 8 }}>
          <div>
            <strong>{i.title || 'Tanpa Judul'}</strong>
            <div className="small muted">{i.kind === 'ebook' ? 'Ebook' : 'Naskah'} · dibagikan {new Date(i.createdAt).toLocaleString('id-ID')}</div>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            <a className="btn btn-sm" href={shareUrl(i.slug)} target="_blank" rel="noopener noreferrer">Buka</a>
            <button className="btn btn-sm" onClick={() => copy(i.slug)}>Salin tautan</button>
            <button className="btn btn-danger btn-sm" disabled={busy !== null} onClick={() => revoke(i)}>
              {busy === i.slug ? 'Mencabut…' : 'Cabut tautan'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
