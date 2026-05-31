import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, supabaseEnabled } from '@/lib/supabase';
import { useSession } from '@/store/session';
import { Field, useToast } from '@/components/ui';

type Mode = 'signin' | 'forgot' | 'reset';

export default function AuthPage() {
  const { session, recovery, loading } = useSession();
  const navigate = useNavigate();
  const push = useToast((s) => s.push);

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  // When a recovery link is opened, force the reset form.
  useEffect(() => { if (recovery) setMode('reset'); }, [recovery]);

  // Once authenticated (and not in recovery), go to the app.
  useEffect(() => {
    if (session && !recovery) navigate('/app', { replace: true });
  }, [session, recovery, navigate]);

  if (!supabaseEnabled) {
    return (
      <Shell>
        <h2>Mode Lokal</h2>
        <p className="muted">Supabase belum dikonfigurasi — app berjalan tanpa login. Data tersimpan di browser.</p>
        <Link to="/app" className="btn btn-primary btn-block">Masuk ke App</Link>
      </Shell>
    );
  }

  async function googleLogin() {
    setBusy(true);
    try {
      const { error } = await supabase!.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${location.origin}/auth` },
      });
      if (error) throw error;
      // sukses → browser redirect ke Google (tidak sampai sini)
    } catch (e) {
      push((e as Error).message || 'Gagal login Google. Pastikan provider Google sudah diaktifkan di Supabase.', 'error');
      setBusy(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error } = await supabase!.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === 'forgot') {
        const { error } = await supabase!.auth.resetPasswordForEmail(email, {
          redirectTo: `${location.origin}/auth`,
        });
        if (error) throw error;
        push('Jika akun ada, link reset telah dikirim ke email.', 'success');
        setMode('signin');
      } else if (mode === 'reset') {
        const { error } = await supabase!.auth.updateUser({ password });
        if (error) throw error;
        push('Password berhasil diubah.', 'success');
        useSession.setState({ recovery: false });
        navigate('/app', { replace: true });
      }
    } catch (err) {
      push((err as Error).message || 'Terjadi kesalahan.', 'error');
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, string> = {
    signin: 'Masuk', forgot: 'Lupa Password', reset: 'Atur Password Baru',
  };

  return (
    <Shell>
      <h2>{titles[mode]}</h2>

      {mode === 'signin' && (
        <>
          <button className="btn btn-ghost btn-block" onClick={googleLogin} disabled={busy}>
            <span>🔵</span> Lanjut dengan Google
          </button>
          <div className="row" style={{ margin: '14px 0', gap: 8 }}>
            <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span className="small muted">atau</span>
            <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>
        </>
      )}

      <form onSubmit={submit}>
        {mode !== 'reset' && (
          <Field label="Email">
            <input className="input" type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="kamu@email.com" />
          </Field>
        )}
        {mode !== 'forgot' && (
          <Field label={mode === 'reset' ? 'Password Baru' : 'Password'}>
            <input className="input" type="password" required minLength={8} value={password}
              onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </Field>
        )}
        <button className="btn btn-primary btn-block" disabled={busy} type="submit">
          {busy ? 'Memproses…' : titles[mode]}
        </button>
      </form>

      <div className="col center small" style={{ marginTop: 16, gap: 6 }}>
        {mode === 'signin' && <>
          <button className="linkbtn" onClick={() => setMode('forgot')}>Lupa password?</button>
          <span className="muted">Akun hanya untuk member berbayar. <a href="https://t.me/NaskahAI" target="_blank" rel="noopener noreferrer">Beli akses / bantuan</a></span>
        </>}
        {(mode === 'forgot' || mode === 'reset') && <button className="linkbtn" onClick={() => setMode('signin')}>← Kembali ke Masuk</button>}
      </div>

      {loading && <p className="small muted center" style={{ marginTop: 12 }}>Memeriksa sesi…</p>}

      <style>{`.linkbtn{background:none;border:none;color:var(--color-primary);font-weight:600;cursor:pointer;padding:0;font-size:13px}`}</style>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 'var(--s-5)' }}>
      <div className="card card-pad" style={{ width: '100%', maxWidth: 400 }}>
        <Link to="/" className="row" style={{ marginBottom: 16, color: 'var(--text)', textDecoration: 'none' }}>
          <span style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--color-primary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>N</span>
          <strong style={{ fontFamily: 'var(--font-heading-modern)' }}>Naskah AI</strong>
        </Link>
        {children}
      </div>
    </div>
  );
}
