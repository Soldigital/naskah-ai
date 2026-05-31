import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { markdownToHtml } from '@/lib/markdown';
import { Spinner } from '@/components/ui';
import { getPublicShare, type PublicShare } from '@/lib/data/share';

export default function SharePage() {
  const { slug } = useParams<{ slug: string }>();
  const [share, setShare] = useState<PublicShare | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'notfound'>('loading');

  useEffect(() => {
    if (!slug) { setState('notfound'); return; }
    getPublicShare(slug)
      .then((s) => { if (s) { setShare(s); setState('ok'); } else setState('notfound'); })
      .catch(() => setState('notfound'));
  }, [slug]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-subtle)' }}>
      <header style={{ position: 'sticky', top: 0, background: 'var(--surface)', borderBottom: '1px solid var(--border)', zIndex: 10 }}>
        <div className="container row between" style={{ padding: '12px var(--s-5)' }}>
          <Link to="/" className="row" style={{ color: 'var(--text)', textDecoration: 'none' }}>
            <span style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--color-primary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>N</span>
            <strong style={{ fontFamily: 'var(--font-heading-modern)' }}>Naskah AI</strong>
          </Link>
          <Link to="/app" className="btn btn-primary btn-sm">Buat punyamu</Link>
        </div>
      </header>

      <div className="container" style={{ maxWidth: 820 }}>
        {state === 'loading' && <div className="card card-pad"><Spinner label="Memuat…" /></div>}

        {state === 'notfound' && (
          <div className="card card-pad center">
            <h2>Konten tidak ditemukan</h2>
            <p className="muted">Tautan mungkin salah atau sudah dihapus.</p>
            <Link to="/" className="btn btn-primary">Ke Beranda</Link>
          </div>
        )}

        {state === 'ok' && share && (
          <>
            <div style={{ margin: '8px 0 16px' }}>
              <span className="badge badge-free">{share.kind === 'ebook' ? 'Ebook' : 'Naskah'}</span>
              <h1 style={{ marginTop: 8 }}>{share.title}</h1>
            </div>

            {share.contentType === 'html' ? (
              <div className="card" style={{ overflow: 'hidden' }}>
                <iframe title={share.title} srcDoc={share.content} sandbox="" style={{ width: '100%', height: 720, border: 0, background: '#fff' }} />
              </div>
            ) : (
              <div className="card card-pad prose" dangerouslySetInnerHTML={{ __html: markdownToHtml(share.content) }} />
            )}

            {share.branded && (
              <p className="small muted center" style={{ marginTop: 20 }}>
                Dibuat dengan <Link to="/">Naskah AI &amp; Ebook Generator</Link>
              </p>
            )}

            <div className="center" style={{ padding: 'var(--s-7) 0' }}>
              <Link to="/app" className="btn btn-primary">Buat naskah/ebook-mu sendiri</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
