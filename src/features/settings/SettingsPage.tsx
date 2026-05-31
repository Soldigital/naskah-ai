import { useState } from 'react';
import { Field, useToast } from '@/components/ui';
import { useSettings } from '@/store/settings';
import { PROVIDERS, type Provider } from '@/lib/ai/types';
import { getKey, setKey, removeKey, isPersisted, forgetAll } from '@/lib/ai/keystore';
import { supabaseEnabled } from '@/lib/supabase';
import type { FontPairing } from '@/lib/export/pdf';

export default function SettingsPage() {
  const s = useSettings();
  const push = useToast((t) => t.push);
  const [, force] = useState(0);
  const refresh = () => force((x) => x + 1);

  return (
    <div className="col" style={{ gap: 'var(--s-5)', maxWidth: 720 }}>
      <div><h1>Pengaturan</h1><p className="muted">API key (BYOK), branding, dan tampilan.</p></div>

      {/* BYOK */}
      <div className="card card-pad col">
        <h3>API Key (BYOK)</h3>
        <p className="small muted" style={{ marginTop: -8 }}>
          🔒 Key disimpan <strong>hanya di perangkat ini</strong> dan dikirim langsung ke provider — tidak pernah ke server kami.
          <br />API key tersimpan saat kamu klik tombol <strong>Simpan</strong> di tiap provider di bawah.
        </p>

        <Field label="Provider aktif">
          <select className="select" value={s.provider} onChange={(e) => { s.setProvider(e.target.value as Provider); refresh(); }}>
            {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </Field>

        <Field label="Model (opsional)" hint={`Default: ${PROVIDERS.find((p) => p.id === s.provider)?.defaultModel}`}>
          <input className="input" value={s.model} onChange={(e) => s.setModel(e.target.value)}
            name="ai-model-id" autoComplete="off" spellCheck={false} autoCapitalize="off"
            placeholder={PROVIDERS.find((p) => p.id === s.provider)?.defaultModel} />
        </Field>

        {PROVIDERS.map((p) => (
          <KeyRow key={p.id} provider={p.id} label={p.label} hint={p.keyHint} onChange={refresh} onToast={push} />
        ))}

        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn btn-danger btn-sm" onClick={() => { forgetAll(); refresh(); push('Semua key dihapus dari perangkat.', 'success'); }}>
            Lupakan semua key
          </button>
        </div>
      </div>

      {/* Branding */}
      <div className="card card-pad col">
        <h3>Branding & Output</h3>
        <p className="small muted" style={{ marginTop: -8 }}>Pengaturan ini tersimpan otomatis saat diubah.</p>
        <Field label="Nama Penulis (untuk export)">
          <input className="input" value={s.authorName} onChange={(e) => s.setAuthorName(e.target.value)} autoComplete="off" />
        </Field>
        <Field label="Default Logo URL" hint="Otomatis dipakai di export PDF.">
          <input className="input" value={s.defaultLogoUrl} onChange={(e) => s.setDefaultLogoUrl(e.target.value)} autoComplete="off" placeholder="https://res.cloudinary.com/..." />
        </Field>
        <Field label="Font Pairing PDF">
          <select className="select" value={s.defaultPairing} onChange={(e) => s.setDefaultPairing(e.target.value as FontPairing)}>
            <option value="formal">Formal — Merriweather + Source Serif</option>
            <option value="modern">Modern — Montserrat + Inter</option>
          </select>
        </Field>
        <button className="btn btn-primary" style={{ marginTop: 8, alignSelf: 'flex-start' }}
          onClick={() => { (document.activeElement as HTMLElement)?.blur?.(); push('Pengaturan tersimpan.', 'success'); }}>
          💾 Simpan Pengaturan
        </button>
      </div>

      {/* Appearance */}
      <div className="card card-pad col">
        <h3>Tampilan</h3>
        <div className="row between">
          <span>Tema gelap</span>
          <button className="btn btn-sm" onClick={s.toggleTheme}>{s.theme === 'dark' ? '🌙 On' : '☀️ Off'}</button>
        </div>
      </div>

      <p className="small muted">
        Mode penyimpanan: {supabaseEnabled ? 'Cloud (Supabase aktif)' : 'Lokal (browser) — atur Supabase untuk login & sinkronisasi cloud.'}
      </p>
    </div>
  );
}

function KeyRow({ provider, label, hint, onChange, onToast }: {
  provider: Provider; label: string; hint: string;
  onChange: () => void; onToast: (m: string, k?: 'success' | 'error' | 'default') => void;
}) {
  const existing = getKey(provider);
  const [val, setVal] = useState('');
  const [persist, setPersist] = useState(isPersisted(provider));
  const [show, setShow] = useState(false);

  function save() {
    if (!val.trim()) return;
    setKey(provider, val, persist);
    setVal('');
    onChange();
    onToast(`${label}: key disimpan.`, 'success');
  }

  return (
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
      <div className="row between">
        <strong className="small">{label}</strong>
        {existing ? <span className="badge badge-pro">tersimpan{isPersisted(provider) ? '' : ' (sesi)'}</span> : <span className="badge badge-free">belum ada</span>}
      </div>
      <div className="row" style={{ marginTop: 6 }}>
        <input className="input grow" type={show ? 'text' : 'password'} value={val}
          name={`byok-${provider}`} autoComplete="off" spellCheck={false}
          onChange={(e) => setVal(e.target.value)} placeholder={existing ? '••••••• (ganti)' : hint} />
        <button className="btn btn-sm" onClick={() => setShow((v) => !v)}>{show ? '🙈' : '👁️'}</button>
        <button className="btn btn-primary btn-sm" onClick={save} disabled={!val.trim()}>Simpan</button>
        {existing && <button className="btn btn-danger btn-sm" onClick={() => { removeKey(provider); onChange(); onToast(`${label}: key dihapus.`); }}>Hapus</button>}
      </div>
      <label className="row small muted" style={{ marginTop: 6, gap: 6 }}>
        <input type="checkbox" checked={persist} onChange={(e) => setPersist(e.target.checked)} />
        Ingat key di perangkat ini (localStorage)
      </label>
    </div>
  );
}
