import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePrefill } from '@/store/prefill';
import { useToast } from '@/components/ui';
import { TEMPLATES, TEMPLATE_CATEGORIES, type Template } from '@/data/templates';

export default function TemplatesPage() {
  const [cat, setCat] = useState<string>('Semua');
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const push = useToast((s) => s.push);
  const setNaskahPrefill = usePrefill((s) => s.setNaskah);
  const setEbookPrefill = usePrefill((s) => s.setEbook);

  const cats = useMemo(() => ['Semua', ...TEMPLATE_CATEGORIES], []);
  const filtered = TEMPLATES.filter((t) => {
    if (cat !== 'Semua' && t.category !== cat) return false;
    if (q && !(`${t.name} ${t.description}`.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  });

  function use(t: Template) {
    if (t.kind === 'naskah' && t.naskah) {
      setNaskahPrefill(t.naskah);
      push(`Template "${t.name}" diterapkan ke form Naskah.`, 'success');
      navigate('/app/naskah');
    } else if (t.kind === 'ebook' && t.ebook) {
      setEbookPrefill(t.ebook);
      push(`Template "${t.name}" diterapkan ke form Ebook.`, 'success');
      navigate('/app/ebook');
    }
  }

  return (
    <div className="col" style={{ gap: 'var(--s-4)' }}>
      <div>
        <h1>Template</h1>
        <p className="muted" style={{ margin: 0 }}>Mulai cepat dari template siap pakai — pilih, lalu sesuaikan.</p>
      </div>

      <input className="input" placeholder="Cari template…" value={q} onChange={(e) => setQ(e.target.value)} />

      <div className="row wrap" style={{ gap: 8 }}>
        {cats.map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 'var(--s-4)' }}>
        {filtered.map((t) => (
          <div key={t.id} className="card card-pad col" style={{ gap: 10 }}>
            <div className="row between">
              <span style={{ fontSize: 26 }}>{t.icon}</span>
              <span className="badge badge-free">{t.kind === 'ebook' ? 'Ebook' : 'Naskah'}</span>
            </div>
            <div>
              <strong>{t.name}</strong>
              <p className="small muted" style={{ margin: '4px 0 0' }}>{t.description}</p>
            </div>
            <button className="btn btn-primary btn-sm btn-block" style={{ marginTop: 'auto' }} onClick={() => use(t)}>
              Pakai Template
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card card-pad muted small center">Tidak ada template yang cocok.</div>
      )}
    </div>
  );
}
