import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Field, Spinner, useToast } from '@/components/ui';
import { hasKey } from '@/lib/ai/keystore';
import { useSettings } from '@/store/settings';
import { useSubscription } from '@/store/subscription';
import { useEbooks } from '@/store/ebooks';
import { usePrefill } from '@/store/prefill';
import { downloadEbookPdf } from '@/lib/export/ebookPdf';
import { downloadEbookDocx } from '@/lib/export/ebookDocx';
import { publishShare } from '@/lib/data/share';
import EmailDialog, { type EmailDoc } from '@/components/EmailDialog';
import type { FontPairing } from '@/lib/export/pdf';
import { useEbookGenerate } from './useEbookGenerate';
import { buildEbookHtml } from './ebookHtml';
import { downloadEbookHtml } from './exportEbook';
import { EMPTY_EBOOK_INPUT, TONES, MAX_CHAPTERS, type EbookInput } from './types';

export default function EbookPage() {
  const { provider, defaultPairing, defaultLogoUrl, authorName } = useSettings();
  const isPro = useSubscription((s) => s.isPro);
  const push = useToast((s) => s.push);
  const g = useEbookGenerate();
  const navigate = useNavigate();
  const { items: savedEbooks, load: loadEbooks, remove: removeEbook } = useEbooks();
  const [input, setInput] = useState<EbookInput>({
    ...EMPTY_EBOOK_INPUT, pairing: defaultPairing, logoUrl: defaultLogoUrl, author: authorName,
  });

  const takeEbookPrefill = usePrefill((s) => s.takeEbook);
  useEffect(() => { loadEbooks(); }, [loadEbooks]);
  useEffect(() => {
    const pre = takeEbookPrefill();
    if (pre) setInput((p) => ({ ...p, ...pre }));
  }, [takeEbookPrefill]);

  const keyReady = hasKey(provider);
  const set = <K extends keyof EbookInput>(k: K, v: EbookInput[K]) => setInput((p) => ({ ...p, [k]: v }));
  const valid = input.title.trim() && input.topic.trim();

  async function start() {
    if (!keyReady) { push('Atur API key dulu di Pengaturan.', 'error'); return; }
    if (!valid) { push('Lengkapi minimal Judul dan Topik.', 'error'); return; }
    const ok = await g.generateOutline(input);
    if (!ok && !isPro) navigate('/app/pro');
  }

  return (
    <div className="col" style={{ gap: 'var(--s-5)' }}>
      <div className="row between wrap">
        <div>
          <h1>Ebook AI</h1>
          <p className="muted" style={{ margin: 0 }}>Outline → isi bab → rakit → export PDF (A4/A5) & HTML.</p>
        </div>
        {g.stage !== 'idle' && <button className="btn btn-ghost btn-sm" onClick={g.reset}>↺ Ebook baru</button>}
      </div>

      {/* STAGE: form */}
      {(g.stage === 'idle' || g.stage === 'outline') && (
        <div className="card card-pad col">
          <div className="row wrap" style={{ gap: 'var(--s-3)' }}>
            <div className="grow"><Field label="Judul Ebook">
              <input className="input" value={input.title} onChange={(e) => set('title', e.target.value)} placeholder="Judul ebook" />
            </Field></div>
          </div>
          <Field label="Topik">
            <textarea className="textarea" value={input.topic} onChange={(e) => set('topic', e.target.value)} placeholder="Tentang apa ebook ini?" />
          </Field>
          <div className="row wrap" style={{ gap: 'var(--s-3)' }}>
            <div className="grow"><Field label="Target Pembaca">
              <input className="input" value={input.targetReader} onChange={(e) => set('targetReader', e.target.value)} placeholder="cth: pemula bisnis" />
            </Field></div>
            <div className="grow"><Field label="Tone">
              <select className="select" value={input.tone} onChange={(e) => set('tone', e.target.value)}>
                {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field></div>
          </div>
          <div className="row wrap" style={{ gap: 'var(--s-3)' }}>
            <div className="grow"><Field label="Jumlah Halaman">
              <input className="input" type="number" min={4} max={80} value={input.pageCount}
                onChange={(e) => set('pageCount', +e.target.value)} />
            </Field></div>
            <div className="grow"><Field label={`Jumlah Bab (maks ${MAX_CHAPTERS})`}>
              <input className="input" type="number" min={1} max={MAX_CHAPTERS} value={input.chapterCount}
                onChange={(e) => set('chapterCount', Math.min(MAX_CHAPTERS, +e.target.value))} />
            </Field></div>
          </div>
          <div className="row wrap" style={{ gap: 'var(--s-3)' }}>
            <div className="grow"><Field label="Penulis">
              <input className="input" value={input.author} onChange={(e) => set('author', e.target.value)} />
            </Field></div>
            <div className="grow"><Field label="Tagline">
              <input className="input" value={input.tagline} onChange={(e) => set('tagline', e.target.value)} />
            </Field></div>
          </div>
          <Field label="Logo URL (opsional)" hint="Muncul di cover, dan back cover.">
            <input className="input" value={input.logoUrl} onChange={(e) => set('logoUrl', e.target.value)} placeholder="https://..." />
          </Field>
          <div className="row wrap" style={{ gap: 'var(--s-5)' }}>
            <Field label="Ukuran">
              <div className="row">
                {(['A4', 'A5'] as const).map((sz) => (
                  <button key={sz} className={`chip ${input.pageSize === sz ? 'active' : ''}`} onClick={() => set('pageSize', sz)}>{sz}</button>
                ))}
              </div>
            </Field>
            <Field label="Font">
              <div className="row">
                {(['formal', 'modern'] as FontPairing[]).map((fp) => (
                  <button key={fp} className={`chip ${input.pairing === fp ? 'active' : ''}`} onClick={() => set('pairing', fp)}>
                    {fp === 'formal' ? 'Formal' : 'Modern'}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <button className="btn btn-primary btn-block" onClick={start} disabled={!valid || g.busy}>
            {g.busy ? <Spinner label="Membuat outline…" /> : '✨ Buat Outline'}
          </button>
          {!keyReady && <p className="small" style={{ color: 'var(--color-warning)' }}>API key belum diatur — buka Pengaturan.</p>}
        </div>
      )}

      {/* Saved ebooks (drafts + completed) */}
      {g.stage === 'idle' && savedEbooks.length > 0 && (
        <div className="card card-pad col">
          <h3 style={{ margin: 0 }}>Ebook Tersimpan</h3>
          {savedEbooks.map((r) => (
            <div key={r.id} className="row between wrap" style={{ gap: 8, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div>
                <strong>{r.ebook.title || 'Tanpa Judul'}</strong>
                <div className="small muted">
                  {r.status === 'complete' ? '✅ Selesai' : '✏️ Draf'} · {r.ebook.chapters.length} bab · {r.ebook.input.pageSize} · {new Date(r.createdAt).toLocaleDateString('id-ID')}
                </div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                {r.status === 'complete'
                  ? <button className="btn btn-sm" onClick={() => g.openEbook(r)}>Buka</button>
                  : <button className="btn btn-primary btn-sm" onClick={() => g.resumeEbook(r)}>Lanjutkan</button>}
                <button className="btn btn-danger btn-sm" onClick={() => removeEbook(r.id)} title="Hapus">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STAGE: review outline */}
      {g.stage === 'review' && g.outline && (
        <OutlineEditor
          outline={g.outline}
          onChange={g.setOutline}
          onBack={g.reset}
          onGenerate={() => g.generateBody(input, g.outline!)}
        />
      )}

      {/* STAGE: chapters generating */}
      {g.stage === 'chapters' && (
        <div className="card card-pad col">
          <div className="row between">
            <strong>Menulis isi ebook…</strong>
            <button className="btn btn-danger btn-sm" onClick={g.cancel}>Batalkan</button>
          </div>
          <div style={{ height: 8, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${(g.progress.current / Math.max(1, g.progress.total)) * 100}%`, background: 'var(--color-primary)', transition: 'width .3s' }} />
          </div>
          <div className="small muted">Bab {g.progress.current} dari {g.progress.total}</div>
          <div className="col" style={{ gap: 8, maxHeight: 360, overflow: 'auto' }}>
            {g.chapters.map((c, idx) => (
              <div key={idx} className="card card-pad" style={{ padding: 12 }}>
                <div className="row"><span>{c.icon}</span><strong className="small">Bab {idx + 1}: {c.title}</strong>
                  {idx + 1 === g.progress.current && <Spinner />}</div>
                {c.body && <div className="small muted" style={{ marginTop: 6, maxHeight: 80, overflow: 'hidden' }}>{c.body.slice(0, 220)}…</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STAGE: done */}
      {g.stage === 'done' && g.ebook && (
        <EbookResult ebook={g.ebook} branded={!isPro} isPro={isPro} />
      )}
    </div>
  );
}

function OutlineEditor({ outline, onChange, onBack, onGenerate }: {
  outline: import('./types').EbookOutline;
  onChange: (o: import('./types').EbookOutline) => void;
  onBack: () => void;
  onGenerate: () => void;
}) {
  const setChapter = (idx: number, title: string) => {
    const chapters = outline.chapters.map((c, i) => (i === idx ? { ...c, title } : c));
    onChange({ ...outline, chapters });
  };
  const setIcon = (idx: number, icon: string) => {
    const chapters = outline.chapters.map((c, i) => (i === idx ? { ...c, icon } : c));
    onChange({ ...outline, chapters });
  };
  const remove = (idx: number) => onChange({ ...outline, chapters: outline.chapters.filter((_, i) => i !== idx) });

  return (
    <div className="card card-pad col">
      <div className="row between"><h3 style={{ margin: 0 }}>Tinjau Outline</h3>
        <span className="small muted">{outline.chapters.length} bab</span></div>
      <Field label="Judul"><input className="input" value={outline.title} onChange={(e) => onChange({ ...outline, title: e.target.value })} /></Field>
      <Field label="Premis"><textarea className="textarea" value={outline.premise} onChange={(e) => onChange({ ...outline, premise: e.target.value })} /></Field>
      <div className="col" style={{ gap: 8 }}>
        <strong className="small">Bab <span className="muted" style={{ fontWeight: 400 }}>(emoji & judul bisa diubah)</span></strong>
        {outline.chapters.map((c, idx) => (
          <div key={idx} className="row" style={{ gap: 8 }}>
            <input
              className="input"
              value={c.icon}
              maxLength={4}
              onChange={(e) => setIcon(idx, e.target.value)}
              style={{ width: 52, textAlign: 'center', fontSize: 18, padding: '8px 4px' }}
              title="Emoji pembuka bab"
            />
            <input className="input grow" value={c.title} onChange={(e) => setChapter(idx, e.target.value)} />
            <button className="btn btn-danger btn-sm" onClick={() => remove(idx)} disabled={outline.chapters.length <= 1}>✕</button>
          </div>
        ))}
      </div>
      <div className="row">
        <button className="btn btn-ghost" onClick={onBack}>← Ulangi</button>
        <button className="btn btn-primary grow" onClick={onGenerate}>📝 Generate Isi Ebook</button>
      </div>
    </div>
  );
}

function ebookToMarkdown(e: import('./types').GeneratedEbook): string {
  const parts: string[] = [`# ${e.title}`];
  if (e.premise) parts.push(e.premise);
  if (e.intro) parts.push('## Pendahuluan', e.intro);
  e.chapters.forEach((c, i) => { parts.push(`## Bab ${i + 1}: ${c.title}`, c.body || ''); });
  if (e.closing) parts.push('## Penutup', e.closing);
  return parts.filter(Boolean).join('\n\n');
}

function EbookResult({ ebook, branded, isPro }: {
  ebook: import('./types').GeneratedEbook; branded: boolean; isPro: boolean;
}) {
  const html = useMemo(() => buildEbookHtml(ebook, { branded }), [ebook, branded]);
  const push = useToast((s) => s.push);
  const [busy, setBusy] = useState<'pdf' | 'docx' | null>(null);
  const [emailDoc, setEmailDoc] = useState<EmailDoc | null>(null);

  async function onPdf() {
    setBusy('pdf');
    try { await downloadEbookPdf(ebook, branded); push('PDF diunduh.', 'success'); }
    catch (e) { push('Gagal membuat PDF: ' + (e as Error).message, 'error'); }
    finally { setBusy(null); }
  }
  async function onWord() {
    setBusy('docx');
    try { await downloadEbookDocx(ebook, branded); push('Word (DOCX) diunduh.', 'success'); }
    catch (e) { push('Gagal membuat Word: ' + (e as Error).message, 'error'); }
    finally { setBusy(null); }
  }
  async function onShare() {
    try {
      const slug = await publishShare({ kind: 'ebook', title: ebook.title, content: buildEbookHtml(ebook, { branded }), contentType: 'html', branded });
      const url = `${location.origin}/s/${slug}`;
      await navigator.clipboard.writeText(url).catch(() => {});
      push('Tautan publik disalin: ' + url, 'success');
    } catch (e) { push((e as Error).message, 'error'); }
  }

  return (
    <div className="col" style={{ gap: 'var(--s-4)' }}>
      <div className="card card-pad row between wrap" style={{ gap: 8 }}>
        <div>
          <strong>{ebook.title}</strong>
          <div className="small muted">{ebook.chapters.length} bab · {ebook.input.pageSize} · {ebook.input.pairing}{isPro ? ' · tanpa watermark' : ''}</div>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn btn-primary btn-sm" onClick={onPdf} disabled={busy !== null}>{busy === 'pdf' ? '⏳ PDF…' : '⬇️ PDF'}</button>
          <button className="btn btn-sm" onClick={onWord} disabled={busy !== null}>{busy === 'docx' ? '⏳ Word…' : '📝 Word'}</button>
          <button className="btn btn-sm" onClick={() => downloadEbookHtml(ebook, branded)}>⬇️ HTML</button>
          <button className="btn btn-sm" onClick={() => setEmailDoc({ title: ebook.title, markdown: ebookToMarkdown(ebook), pairing: ebook.input.pairing, author: ebook.input.author })}>📧 Email</button>
          <button className="btn btn-sm" onClick={onShare}>🔗 Bagikan</button>
          {!isPro && <Link to="/app/pro" className="btn btn-sm">⭐ Hilangkan watermark (Pro)</Link>}
        </div>
      </div>
      <div className="card" style={{ overflow: 'hidden' }}>
        <iframe title="Preview Ebook" srcDoc={html} sandbox="" style={{ width: '100%', height: 640, border: 0, background: '#fff' }} />
      </div>
      {emailDoc && <EmailDialog doc={emailDoc} onClose={() => setEmailDoc(null)} />}
    </div>
  );
}
