import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Field, Spinner, useToast } from '@/components/ui';
import { hasKey } from '@/lib/ai/keystore';
import { useSettings } from '@/store/settings';
import { usePrompterSource } from '@/store/prompter';
import { usePrefill } from '@/store/prefill';
import { markdownToHtml } from '@/lib/markdown';
import { downloadTxt } from '@/lib/export/txt';
import { downloadNaskahPdf } from '@/lib/export/pdfBytes';
import { downloadDocx } from '@/lib/export/docx';
import { publishShare } from '@/lib/data/share';
import EmailDialog, { type EmailDoc } from '@/components/EmailDialog';
import { useSubscription } from '@/store/subscription';
import { useGenerate } from './useGenerate';
import {
  EMPTY_INPUT, NASKAH_TYPES, OUTPUT_TABS, STYLES,
  type NaskahInput, type OutputVariant,
} from './types';

export default function NaskahPage() {
  const [input, setInput] = useState<NaskahInput>(EMPTY_INPUT);
  const [tab, setTab] = useState<OutputVariant>('lengkap');
  const { provider, defaultPairing, defaultLogoUrl, authorName } = useSettings();
  const { outputs, busy, current, generateAll, cancel } = useGenerate();
  const isPro = useSubscription((s) => s.isPro);
  const push = useToast((s) => s.push);
  const navigate = useNavigate();
  const setSource = usePrompterSource((s) => s.setSource);
  const takeNaskahPrefill = usePrefill((s) => s.takeNaskah);
  const [emailDoc, setEmailDoc] = useState<EmailDoc | null>(null);
  const [sharing, setSharing] = useState(false);

  async function shareNaskah() {
    const text = outputs[tab];
    if (!text) return;
    setSharing(true);
    try {
      const slug = await publishShare({
        kind: 'naskah', title: input.title || 'Naskah', content: text,
        contentType: 'markdown', branded: !isPro,
      });
      const url = `${location.origin}/s/${slug}`;
      await navigator.clipboard.writeText(url).catch(() => {});
      push('Tautan publik disalin: ' + url, 'success');
    } catch (e) {
      push((e as Error).message, 'error');
    } finally {
      setSharing(false);
    }
  }

  // Apply a template's values if one was selected on the Template page.
  useEffect(() => {
    const pre = takeNaskahPrefill();
    if (pre) setInput((p) => ({ ...p, ...pre }));
  }, [takeNaskahPrefill]);

  const keyReady = hasKey(provider);
  const valid = input.title.trim() && input.topic.trim() &&
    (input.type !== 'Other' || input.customType.trim());

  const set = <K extends keyof NaskahInput>(k: K, v: NaskahInput[K]) =>
    setInput((p) => ({ ...p, [k]: v }));

  const currentText = outputs[tab];
  const html = useMemo(() => markdownToHtml(currentText || ''), [currentText]);

  async function onGenerate() {
    if (!keyReady) { push('Atur API key dulu di Pengaturan.', 'error'); return; }
    if (!valid) { push('Lengkapi minimal Judul, Topik, dan Jenis.', 'error'); return; }
    const res = await generateAll({ ...input, logoUrl: input.logoUrl || defaultLogoUrl });
    if (res.proRequired) navigate('/app/pro');
  }

  function toPrompter() {
    if (!currentText) return;
    setSource(input.title || 'Naskah', currentText);
    navigate('/app/teleprompter');
  }

  return (
    <div className="col" style={{ gap: 'var(--s-5)' }}>
      <div>
        <h1>Naskah AI</h1>
        <p className="muted">Pilih jenis, isi brief, lalu generate 5 variasi sekaligus.</p>
      </div>

      <div className="naskah-grid">
        {/* Config */}
        <div className="card card-pad col">
          <Field label="Jenis Naskah">
            <div className="row wrap" style={{ gap: 8 }}>
              {NASKAH_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${input.type === t ? 'active' : ''}`}
                  onClick={() => set('type', t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>

          {input.type === 'Other' && (
            <Field label="Jenis Custom">
              <input className="input" value={input.customType}
                onChange={(e) => set('customType', e.target.value)}
                placeholder="cth: Naskah Drama, Doa Pembuka..." />
            </Field>
          )}

          <Field label="Judul">
            <input className="input" value={input.title} onChange={(e) => set('title', e.target.value)}
              placeholder="Judul naskah" />
          </Field>

          <Field label="Topik">
            <textarea className="textarea" value={input.topic} onChange={(e) => set('topic', e.target.value)}
              placeholder="Apa yang ingin disampaikan?" />
          </Field>

          <div className="row wrap" style={{ gap: 'var(--s-3)' }}>
            <div className="grow"><Field label="Target Audience">
              <input className="input" value={input.audience} onChange={(e) => set('audience', e.target.value)}
                placeholder="cth: jamaah, mahasiswa, pelanggan" />
            </Field></div>
            <div className="grow"><Field label="Durasi">
              <input className="input" value={input.duration} onChange={(e) => set('duration', e.target.value)}
                placeholder="cth: 5 menit, 800 kata" />
            </Field></div>
          </div>

          <Field label="Gaya Bahasa">
            <select className="select" value={input.style} onChange={(e) => set('style', e.target.value)}>
              {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          {input.style === 'Other' && (
            <Field label="Gaya Custom">
              <input className="input" value={input.customStyle} onChange={(e) => set('customStyle', e.target.value)} />
            </Field>
          )}

          <Field label="Tujuan (opsional)">
            <input className="input" value={input.objective} onChange={(e) => set('objective', e.target.value)} />
          </Field>
          <Field label="CTA (opsional)">
            <input className="input" value={input.cta} onChange={(e) => set('cta', e.target.value)} />
          </Field>
          <Field label="Logo URL (opsional)" hint="Dipakai saat export PDF. PNG/JPG/WEBP atau URL Cloudinary.">
            <input className="input" value={input.logoUrl} onChange={(e) => set('logoUrl', e.target.value)}
              placeholder={defaultLogoUrl || 'https://...'} />
          </Field>

          {busy ? (
            <button className="btn btn-danger btn-block" onClick={cancel}>Batalkan</button>
          ) : (
            <button className="btn btn-primary btn-block" onClick={onGenerate} disabled={!valid}>
              ✨ Generate Naskah
            </button>
          )}
          {!keyReady && <p className="small" style={{ color: 'var(--color-warning)' }}>API key belum diatur — buka Pengaturan.</p>}
        </div>

        {/* Output */}
        <div className="card card-pad col">
          <div className="tabs">
            {OUTPUT_TABS.map((t) => (
              <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                {t.label}{current === t.id && ' …'}
              </button>
            ))}
          </div>

          {busy && current && (
            <div className="row small muted"><Spinner /> Menulis {OUTPUT_TABS.find((t) => t.id === current)?.label}…</div>
          )}

          {currentText ? (
            <>
              <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
              <div className="row wrap" style={{ gap: 8, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <button className="btn btn-sm" onClick={() => { navigator.clipboard.writeText(currentText); push('Disalin.', 'success'); }}>📋 Salin</button>
                <button className="btn btn-sm" onClick={toPrompter}>🎬 Teleprompter</button>
                <button className="btn btn-sm" onClick={() => downloadTxt(input.title || 'naskah', currentText)}>⬇️ TXT</button>
                <button className="btn btn-sm" onClick={() => { downloadNaskahPdf(input.title || 'Naskah', currentText, { author: authorName, branded: !isPro }).catch((e) => push('Gagal PDF: ' + (e as Error).message, 'error')); }}>⬇️ PDF</button>
                <button className="btn btn-sm" onClick={() => { downloadDocx(input.title || 'naskah', currentText, { pairing: defaultPairing, author: authorName }).catch((e) => push('Gagal Word: ' + (e as Error).message, 'error')); }}>📝 Word</button>
                <button className="btn btn-sm" onClick={() => setEmailDoc({ title: input.title || 'Naskah', markdown: currentText, pairing: defaultPairing, author: authorName })}>📧 Email</button>
                <button className="btn btn-sm" onClick={shareNaskah} disabled={sharing}>{sharing ? '⏳ Bagikan…' : '🔗 Bagikan'}</button>
              </div>
            </>
          ) : (
            <div className="muted small center" style={{ padding: 'var(--s-6) 0' }}>
              {busy ? 'Memproses…' : 'Hasil naskah akan muncul di sini.'}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .naskah-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s-4); align-items: start; }
        @media (max-width: 900px) { .naskah-grid { grid-template-columns: 1fr; } }
      `}</style>

      {emailDoc && <EmailDialog doc={emailDoc} onClose={() => setEmailDoc(null)} />}
    </div>
  );
}
