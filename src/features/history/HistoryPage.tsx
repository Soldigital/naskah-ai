import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocuments } from '@/store/documents';
import { useEbooks } from '@/store/ebooks';
import { usePrompterSource } from '@/store/prompter';
import { downloadTxt } from '@/lib/export/txt';
import { downloadNaskahPdf } from '@/lib/export/pdfBytes';
import { downloadDocx } from '@/lib/export/docx';
import { publishShare } from '@/lib/data/share';
import EmailDialog, { type EmailDoc } from '@/components/EmailDialog';
import { markdownToHtml } from '@/lib/markdown';
import { useSettings } from '@/store/settings';
import { useSubscription } from '@/store/subscription';
import { downloadEbookHtml } from '@/features/ebook/exportEbook';
import { downloadEbookPdf } from '@/lib/export/ebookPdf';
import { downloadEbookDocx } from '@/lib/export/ebookDocx';
import { buildEbookHtml } from '@/features/ebook/ebookHtml';
import { OUTPUT_TABS, type OutputVariant } from '@/features/naskah/types';
import { EmptyState, Spinner, useToast } from '@/components/ui';
import ShareLinks from './ShareLinks';

type MainTab = 'naskah' | 'ebook' | 'tautan';

export default function HistoryPage() {
  const [mainTab, setMainTab] = useState<MainTab>('naskah');

  return (
    <div className="col" style={{ gap: 'var(--s-4)' }}>
      <h1 style={{ margin: 0 }}>Riwayat</h1>
      <div className="tabs">
        <button className={`tab ${mainTab === 'naskah' ? 'active' : ''}`} onClick={() => setMainTab('naskah')}>Naskah</button>
        <button className={`tab ${mainTab === 'ebook' ? 'active' : ''}`} onClick={() => setMainTab('ebook')}>Ebook</button>
        <button className={`tab ${mainTab === 'tautan' ? 'active' : ''}`} onClick={() => setMainTab('tautan')}>Tautan berbagi</button>
      </div>
      {mainTab === 'naskah' && <NaskahHistory />}
      {mainTab === 'ebook' && <EbookHistory />}
      {mainTab === 'tautan' && <ShareLinks />}
    </div>
  );
}

/* ---------------- Naskah tab ---------------- */
function NaskahHistory() {
  const { items, loading, loaded, error, load, remove, clear } = useDocuments();
  const [openId, setOpenId] = useState<string | null>(null);
  const [tab, setTab] = useState<OutputVariant>('lengkap');
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const setSource = usePrompterSource((s) => s.setSource);
  const { defaultPairing, defaultLogoUrl, authorName } = useSettings();
  const isPro = useSubscription((s) => s.isPro);
  const push = useToast((s) => s.push);
  const [emailDoc, setEmailDoc] = useState<EmailDoc | null>(null);

  useEffect(() => { load(); }, [load]);

  async function shareItem(title: string, markdown: string) {
    try {
      const slug = await publishShare({ kind: 'naskah', title, content: markdown, contentType: 'markdown', branded: !isPro });
      const url = `${location.origin}/s/${slug}`;
      await navigator.clipboard.writeText(url).catch(() => {});
      push('Tautan publik disalin: ' + url, 'success');
    } catch (e) {
      push((e as Error).message, 'error');
    }
  }

  const filtered = items.filter((i) =>
    !q || i.title.toLowerCase().includes(q.toLowerCase()) || i.type.toLowerCase().includes(q.toLowerCase()));
  const open = items.find((i) => i.id === openId);

  async function onRemove(id: string) {
    try { await remove(id); } catch (e) { push('Gagal menghapus: ' + (e as Error).message, 'error'); }
  }
  async function onClear() {
    if (!confirm('Hapus semua riwayat naskah?')) return;
    try { await clear(); push('Riwayat dihapus.', 'success'); }
    catch (e) { push('Gagal menghapus: ' + (e as Error).message, 'error'); }
  }

  if (error) return <div className="card card-pad small" style={{ color: 'var(--color-danger)' }}>Gagal memuat: {error}</div>;
  if (loading && items.length === 0) return <div className="card card-pad"><Spinner label="Memuat…" /></div>;
  if (loaded && items.length === 0) return <EmptyState title="Belum ada naskah" sub="Naskah yang kamu generate tersimpan otomatis di sini." />;

  return (
    <div className="col" style={{ gap: 'var(--s-4)' }}>
      <div className="row between wrap">
        <input className="input grow" placeholder="Cari judul / jenis…" value={q} onChange={(e) => setQ(e.target.value)} />
        {items.length > 0 && <button className="btn btn-danger btn-sm" onClick={onClear}>Hapus semua</button>}
      </div>
      <div className="col">
        {filtered.map((i) => (
          <div key={i.id} className="card card-pad">
            <div className="row between wrap">
              <button className="grow" style={{ textAlign: 'left', background: 'none', border: 'none', color: 'var(--text)' }}
                onClick={() => { setOpenId(openId === i.id ? null : i.id); setTab('lengkap'); }}>
                <strong>{i.title}</strong>
                <div className="small muted">{i.type} · {new Date(i.createdAt).toLocaleString('id-ID')} · {i.provider}</div>
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => onRemove(i.id)}>🗑️</button>
            </div>
            {open?.id === i.id && (
              <div className="col" style={{ marginTop: 12, gap: 10 }}>
                <div className="tabs">
                  {OUTPUT_TABS.map((t) => (
                    <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
                  ))}
                </div>
                <div className="prose" dangerouslySetInnerHTML={{ __html: markdownToHtml(i.outputs[tab] || '') }} />
                <div className="row wrap" style={{ gap: 8 }}>
                  <button className="btn btn-sm" onClick={() => { navigator.clipboard.writeText(i.outputs[tab]); push('Disalin.', 'success'); }}>📋 Salin</button>
                  <button className="btn btn-sm" onClick={() => { setSource(i.title, i.outputs[tab]); navigate('/app/teleprompter'); }}>🎬 Teleprompter</button>
                  <button className="btn btn-sm" onClick={() => downloadTxt(i.title, i.outputs[tab])}>⬇️ TXT</button>
                  <button className="btn btn-sm" onClick={() => { downloadNaskahPdf(i.title, i.outputs[tab], { author: authorName, branded: !isPro }).catch((e) => push('Gagal PDF: ' + (e as Error).message, 'error')); }}>⬇️ PDF</button>
                  <button className="btn btn-sm" onClick={() => downloadDocx(i.title, i.outputs[tab], { pairing: defaultPairing, author: authorName })}>📝 Word</button>
                  <button className="btn btn-sm" onClick={() => setEmailDoc({ title: i.title, markdown: i.outputs[tab], pairing: defaultPairing, author: authorName })}>📧 Email</button>
                  <button className="btn btn-sm" onClick={() => shareItem(i.title, i.outputs[tab])}>🔗 Bagikan</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {emailDoc && <EmailDialog doc={emailDoc} onClose={() => setEmailDoc(null)} />}
    </div>
  );
}

/* ---------------- Ebook tab ---------------- */
function EbookHistory() {
  const { items, loading, loaded, error, load, remove } = useEbooks();
  const isPro = useSubscription((s) => s.isPro);
  const navigate = useNavigate();
  const push = useToast((s) => s.push);

  useEffect(() => { load(); }, [load]);

  async function onRemove(id: string) {
    try { await remove(id); push('Ebook dihapus.', 'success'); }
    catch (e) { push('Gagal menghapus: ' + (e as Error).message, 'error'); }
  }

  if (error) return <div className="card card-pad small" style={{ color: 'var(--color-danger)' }}>Gagal memuat: {error}</div>;
  if (loading && items.length === 0) return <div className="card card-pad"><Spinner label="Memuat…" /></div>;
  if (loaded && items.length === 0) return (
    <EmptyState title="Belum ada ebook" sub="Ebook yang kamu buat tersimpan di sini."
      action={<button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/app/ebook')}>Buat Ebook</button>} />
  );

  return (
    <div className="col">
      {items.map((r) => (
        <div key={r.id} className="card card-pad row between wrap" style={{ gap: 8 }}>
          <div>
            <strong>{r.ebook.title || 'Tanpa Judul'}</strong>
            <div className="small muted">
              {r.status === 'complete' ? '✅ Selesai' : '✏️ Draf'} · {r.ebook.chapters.length} bab · {r.ebook.input.pageSize} · {new Date(r.createdAt).toLocaleDateString('id-ID')}
            </div>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            {r.status === 'complete' ? (
              <>
                <button className="btn btn-sm" onClick={() => { downloadEbookPdf(r.ebook, !isPro).catch((e) => push('Gagal PDF: ' + (e as Error).message, 'error')); }}>⬇️ PDF</button>
                <button className="btn btn-sm" onClick={() => { downloadEbookDocx(r.ebook, !isPro).catch((e) => push('Gagal Word: ' + (e as Error).message, 'error')); }}>📝 Word</button>
                <button className="btn btn-sm" onClick={() => downloadEbookHtml(r.ebook, !isPro)}>⬇️ HTML</button>
                <button className="btn btn-sm" onClick={async () => {
                  try {
                    const slug = await publishShare({ kind: 'ebook', title: r.ebook.title, content: buildEbookHtml(r.ebook, { branded: !isPro }), contentType: 'html', branded: !isPro });
                    const url = `${location.origin}/s/${slug}`;
                    await navigator.clipboard.writeText(url).catch(() => {});
                    push('Tautan publik disalin: ' + url, 'success');
                  } catch (e) { push((e as Error).message, 'error'); }
                }}>🔗 Bagikan</button>
              </>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/app/ebook')}>Lanjutkan</button>
            )}
            <button className="btn btn-danger btn-sm" onClick={() => onRemove(r.id)}>🗑️</button>
          </div>
        </div>
      ))}
    </div>
  );
}
