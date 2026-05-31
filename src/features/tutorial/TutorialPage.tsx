import { Link } from 'react-router-dom';

const CLOUDINARY_REF = 'https://cloudinary.com/invites/lpov9zyyucivvxsnalc5/wkxrwnuf1yyvux9idl3u?t=default';
const TELEGRAM = 'https://t.me/NaskahAI';
// 👇 Ganti ID video tutorial di sini (ambil dari URL YouTube: youtu.be/<ID> atau watch?v=<ID>)
const TUTORIAL_VIDEO_ID = 'D0UnqGm_miA';

interface ProviderGuide {
  id: string;
  label: string;
  icon: string;
  keyUrl: string;
  keyLabel: string;
  defaultModel: string;
  keyHint: string;
  note: string;
}

const PROVIDER_GUIDES: ProviderGuide[] = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    icon: '✨',
    keyUrl: 'https://aistudio.google.com/app/apikey',
    keyLabel: 'Google AI Studio → Get API key',
    defaultModel: 'gemini-2.0-flash',
    keyHint: 'AIza...',
    note: 'Paling direkomendasikan untuk pemula — ada free-tier yang cukup untuk mulai. Login dengan akun Google, klik "Create API key", lalu salin.',
  },
  {
    id: 'openai',
    label: 'OpenAI (ChatGPT)',
    icon: '🤖',
    keyUrl: 'https://platform.openai.com/api-keys',
    keyLabel: 'platform.openai.com → API keys',
    defaultModel: 'gpt-4o-mini',
    keyHint: 'sk-...',
    note: 'Butuh saldo/billing aktif. Buat "Create new secret key", salin sekali (tidak bisa dilihat lagi).',
  },
  {
    id: 'claude',
    label: 'Anthropic Claude',
    icon: '🧠',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    keyLabel: 'console.anthropic.com → API Keys',
    defaultModel: 'claude-3-5-sonnet-latest',
    keyHint: 'sk-ant-...',
    note: 'Butuh saldo aktif. Kualitas tulisan panjang sangat baik. Buat key di menu Settings → API Keys.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    icon: '🔀',
    keyUrl: 'https://openrouter.ai/keys',
    keyLabel: 'openrouter.ai → Keys',
    defaultModel: 'openai/gpt-4o-mini',
    keyHint: 'sk-or-...',
    note: 'Satu key untuk banyak model. Model berbayar butuh kredit; model gratis (akhiran ":free") limitnya ketat. Isi field "Model" di Pengaturan untuk memilih model.',
  },
];

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
      <span style={{
        flexShrink: 0, width: 26, height: 26, borderRadius: 999, background: 'var(--color-primary-50)',
        color: 'var(--color-primary)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13,
      }}>{n}</span>
      <div style={{ paddingTop: 2 }}>{children}</div>
    </div>
  );
}

export default function TutorialPage() {
  return (
    <div className="col" style={{ gap: 'var(--s-5)', maxWidth: 820 }}>
      <div>
        <h1 style={{ marginBottom: 4 }}>📖 Tutorial</h1>
        <p className="muted" style={{ margin: 0 }}>Panduan cepat memakai Naskah AI &amp; Ebook Generator.</p>
      </div>

      {/* Video tutorial */}
      <div className="card card-pad col" style={{ gap: 12 }}>
        <h3 style={{ margin: 0 }}>🎥 Video Tutorial</h3>
        <div style={{
          position: 'relative', width: '100%', aspectRatio: '16 / 9',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border)',
        }}>
          <iframe
            src={`https://www.youtube.com/embed/${TUTORIAL_VIDEO_ID}`}
            title="Video Tutorial Naskah AI"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>

      {/* Quick start */}
      <div className="card card-pad col" style={{ gap: 12 }}>
        <h3 style={{ margin: 0 }}>🚀 Mulai Cepat</h3>
        <Step n={1}>
          Pilih provider AI &amp; tempel <strong>API key</strong> kamu di{' '}
          <Link to="/app/pengaturan">Pengaturan</Link> (lihat panduan per provider di bawah).
        </Step>
        <Step n={2}>
          Buka <Link to="/app/naskah">Naskah AI</Link> atau <Link to="/app/ebook">Ebook AI</Link>, isi brief, lalu klik <strong>Generate</strong>.
        </Step>
        <Step n={3}>
          Export hasil ke <strong>PDF / Word / HTML</strong>, kirim via email, atau bagikan tautan publik.
        </Step>
      </div>

      {/* API setup per provider */}
      <div className="card card-pad col" style={{ gap: 14 }}>
        <div>
          <h3 style={{ margin: 0 }}>🔑 Cara Setting API (BYOK)</h3>
          <p className="small muted" style={{ margin: '4px 0 0' }}>
            BYOK = Bring Your Own Key. Key disimpan <strong>hanya di perangkatmu</strong>, dikirim langsung ke
            provider — tidak pernah ke server kami. Setelah dapat key, buka{' '}
            <Link to="/app/pengaturan">Pengaturan → API Key</Link>, pilih provider, tempel, lalu klik <strong>Simpan</strong>.
          </p>
        </div>
        {PROVIDER_GUIDES.map((p) => (
          <div key={p.id} style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div className="row between wrap" style={{ gap: 8 }}>
              <strong>{p.icon} {p.label}</strong>
              <a className="btn btn-primary btn-sm" href={p.keyUrl} target="_blank" rel="noopener noreferrer">
                Ambil API Key →
              </a>
            </div>
            <div className="small muted" style={{ marginTop: 6 }}>
              <div>📍 Lokasi: {p.keyLabel}</div>
              <div>🔤 Format key: <code>{p.keyHint}</code> · Model default: <code>{p.defaultModel}</code></div>
              <div style={{ marginTop: 4 }}>{p.note}</div>
            </div>
          </div>
        ))}
        <p className="small" style={{ margin: 0, color: 'var(--color-warning)' }}>
          ⚠️ Tiap provider punya tombol <strong>Simpan</strong> sendiri di Pengaturan. Pastikan kamu klik Simpan
          setelah menempel key. Jangan tempel email di kolom “Model”.
        </p>
      </div>

      {/* Cloudinary logo guide */}
      <div className="card card-pad col" style={{ gap: 12 }}>
        <h3 style={{ margin: 0 }}>🖼️ Cara Mendapatkan URL Logo (Cloudinary)</h3>
        <p className="small muted" style={{ margin: 0 }}>
          Untuk menampilkan logo di cover/footer export, kamu butuh <strong>URL gambar</strong> (bukan file dari
          komputer). Cara termudah &amp; gratis: pakai Cloudinary.
        </p>
        <Step n={1}>
          Daftar akun Cloudinary gratis lewat tombol di bawah.
        </Step>
        <Step n={2}>
          Buka <strong>Media Library</strong> → <strong>Upload</strong> logo kamu (PNG/JPG/WEBP).
        </Step>
        <Step n={3}>
          Klik gambar yang sudah diupload → <strong>Copy URL</strong> (alamat diawali <code>https://res.cloudinary.com/...</code>).
        </Step>
        <Step n={4}>
          Tempel URL itu di <Link to="/app/pengaturan">Pengaturan → Default Logo URL</Link> (atau kolom Logo saat membuat naskah/ebook).
        </Step>
        <a className="btn btn-primary" href={CLOUDINARY_REF} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start' }}>
          ☁️ Daftar Cloudinary (gratis)
        </a>
      </div>

      {/* Support */}
      <div className="card card-pad col" style={{ gap: 10 }}>
        <h3 style={{ margin: 0 }}>💬 Butuh Bantuan?</h3>
        <p className="small muted" style={{ margin: 0 }}>
          Ada pertanyaan atau kendala? Hubungi kami:
        </p>
        <div className="row wrap" style={{ gap: 8 }}>
          <a className="btn btn-primary" href={TELEGRAM} target="_blank" rel="noopener noreferrer">
            Support via Telegram
          </a>
          <span className="small muted" style={{ alignSelf: 'center' }}>
            atau pakai <strong>Live Chat</strong> di pojok kanan bawah layar.
          </span>
        </div>
      </div>
    </div>
  );
}
