import { Link } from 'react-router-dom';
import { PORTFOLIO } from '@/data/portfolio';
import PortfolioCover from '@/features/portfolio/PortfolioCover';
import { PRO_PRICE_LABEL, PRO_NORMAL_LABEL } from '@/lib/data/billing';

const FEATURES = [
  { icon: '✍️', title: 'Naskah AI', desc: '20+ jenis naskah — pidato, kultum, script video, sales copy — plus tipe custom. 5 variasi output sekaligus.' },
  { icon: '🎬', title: 'Teleprompter', desc: 'Baca naskah langsung dengan kontrol kecepatan, ukuran teks, mirror, dan fullscreen.' },
  { icon: '📘', title: 'Ebook AI', desc: 'Dari outline sampai PDF print-ready (A4/A5) dengan ilustrasi & branding otomatis.' },
  { icon: '🎨', title: 'Branding', desc: 'Logo kamu otomatis di cover, header, footer, dan back cover.' },
  { icon: '📤', title: 'Export', desc: 'PDF, TXT, HTML, DOCX — siap dibagikan atau dicetak.' },
  { icon: '🔑', title: 'BYOK', desc: 'Pakai API key sendiri: Gemini, OpenAI, Claude, OpenRouter. Privat & hemat.' },
];

export default function LandingPage() {
  return (
    <div>
      {/* Nav */}
      <header style={{
        position: 'sticky', top: 0, background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        zIndex: 10,
      }}>
        <div className="container row between" style={{ padding: '14px var(--s-5)' }}>
          <div className="row">
            <span style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--color-primary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>N</span>
            <strong style={{ fontFamily: 'var(--font-heading-modern)', fontSize: 18 }}>Naskah AI</strong>
          </div>
          <Link to="/app" className="btn btn-ghost btn-sm">Masuk</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container center" style={{ paddingTop: 'var(--s-8)', paddingBottom: 'var(--s-7)' }}>
        <span className="chip" style={{ marginBottom: 16 }}>🚀 AI Content Studio · BYOK</span>
        <h1 style={{ fontFamily: 'var(--font-heading-modern)', fontSize: 'clamp(28px, 5vw, 44px)', lineHeight: 1.15, maxWidth: 760, margin: '0 auto 16px' }}>
          Buat Naskah & Ebook Profesional dengan AI — dalam Hitungan Menit.
        </h1>
        <p className="muted" style={{ fontSize: 18, maxWidth: 620, margin: '0 auto 24px' }}>
          Pidato, kultum, script video, sampai ebook lengkap. Tulis, latihan di teleprompter, lalu export PDF.
        </p>
        <div className="row" style={{ justifyContent: 'center', marginBottom: 12 }}>
          <Link to="/checkout" className="btn btn-primary">Beli Akses — {PRO_PRICE_LABEL}</Link>
          <Link to="/app" className="btn btn-ghost">Masuk</Link>
        </div>
        <p className="small muted">Pakai API key kamu sendiri (BYOK) • Sekali bayar, akses selamanya</p>
      </section>

      {/* Demo video */}
      <section className="container" style={{ paddingBottom: 'var(--s-8)' }}>
        <h2 className="center">Lihat cara kerjanya</h2>
        <div style={{
          position: 'relative', width: '100%', maxWidth: 860, margin: '0 auto',
          aspectRatio: '16 / 9', borderRadius: 'var(--radius-lg)', overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)',
        }}>
          <iframe
            src="https://www.youtube.com/embed/1gj9oG9LKsw"
            title="Demo Naskah AI"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>

      {/* Features */}
      <section className="container" style={{ paddingBottom: 'var(--s-8)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--s-4)' }}>
          {FEATURES.map((f) => (
            <div key={f.title} className="card card-pad">
              <div style={{ fontSize: 28, marginBottom: 8 }}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p className="muted small">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing — Pro only */}
      <section className="container" style={{ paddingBottom: 'var(--s-8)' }}>
        <h2 className="center">Satu paket, semua fitur</h2>
        <p className="muted center" style={{ marginTop: -8 }}>Sekali bayar, akses selamanya. Tanpa langganan bulanan.</p>
        <div className="card card-pad" style={{ borderColor: 'var(--color-primary)', borderWidth: 2, maxWidth: 420, margin: '24px auto 0', textAlign: 'center' }}>
          <span className="badge badge-pro">Pro · Lifetime</span>
          <div style={{ marginTop: 12 }}>
            <span className="muted" style={{ textDecoration: 'line-through', fontSize: 16 }}>{PRO_NORMAL_LABEL}</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 34 }}>{PRO_PRICE_LABEL} <span className="badge badge-pro">PROMO</span></h2>
            <div className="small muted">sekali bayar · selamanya</div>
          </div>
          <ul className="prose small" style={{ marginTop: 14, textAlign: 'left' }}>
            <li>Generate naskah & ebook tanpa batas</li>
            <li>Ebook dengan ilustrasi gambar otomatis</li>
            <li>Export PDF tanpa watermark + HTML</li>
            <li>Teleprompter + semua template</li>
            <li>Berlaku selamanya</li>
          </ul>
          <Link to="/checkout" className="btn btn-primary btn-block">Beli Akses — {PRO_PRICE_LABEL}</Link>
        </div>
      </section>

      {/* Portfolio (4) */}
      <section className="container" style={{ paddingBottom: 'var(--s-8)' }}>
        <div className="center" style={{ marginBottom: 'var(--s-5)' }}>
          <h2 style={{ margin: 0 }}>Portfolio Ebook</h2>
          <p className="muted">Contoh ebook yang dibuat dengan Naskah AI.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 'var(--s-4)' }}>
          {PORTFOLIO.map((item) => (
            <div key={item.id} className="col" style={{ gap: 8 }}>
              <PortfolioCover item={item} />
              <strong style={{ fontSize: 13 }}>{item.title}</strong>
              <a className="btn btn-ghost btn-sm btn-block" href={item.accessUrl} target="_blank" rel="noreferrer">🔗 Link Akses</a>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container center" style={{ paddingBottom: 'var(--s-8)' }}>
        <div className="card card-pad" style={{ background: 'linear-gradient(90deg,#4f46e5,#06b6d4)', color: '#fff', border: 'none' }}>
          <h2 style={{ color: '#fff' }}>Mulai buat naskah & ebook profesionalmu.</h2>
          <Link to="/checkout" className="btn" style={{ background: '#fff', color: 'var(--color-primary)' }}>Beli Akses — {PRO_PRICE_LABEL}</Link>
        </div>
        <p className="small muted" style={{ marginTop: 24 }}>© {new Date().getFullYear()} Naskah AI & Ebook Generator</p>
        <p className="small"><a href="https://t.me/NaskahAI" target="_blank" rel="noopener noreferrer">💬 Support via Telegram</a></p>
      </section>
    </div>
  );
}
