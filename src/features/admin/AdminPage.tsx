import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/store/session';
import { isAdminEmail } from '@/lib/admin';
import { Field, Spinner, useToast } from '@/components/ui';

interface AdminUser { id: string; email: string | null; createdAt: string; lastSignIn?: string | null; isPro: boolean }

async function adminFetch(method: 'GET' | 'POST', body?: unknown): Promise<any> {
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
  const token = data.session?.access_token;
  if (!token) throw new Error('Sesi tidak valid.');
  const res = await fetch('/.netlify/functions/admin-users', {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Gagal (${res.status})`);
  return json;
}

export default function AdminPage() {
  const { user } = useSession();
  const push = useToast((s) => s.push);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [acting, setActing] = useState<string | null>(null);

  // Create-user form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  const isAdmin = isAdminEmail(user?.email);

  async function load() {
    setLoading(true);
    try { const { users } = await adminFetch('GET'); setUsers(users || []); }
    catch (e) { push((e as Error).message, 'error'); }
    finally { setLoading(false); }
  }

  useEffect(() => { if (isAdmin) load(); /* eslint-disable-next-line */ }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/app" replace />;

  async function toggle(u: AdminUser) {
    setActing(u.id);
    try {
      await adminFetch('POST', { action: u.isPro ? 'revoke' : 'grant', userId: u.id });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, isPro: !u.isPro } : x)));
      push(u.isPro ? 'Akses dicabut.' : 'Akses diaktifkan.', 'success');
    } catch (e) { push((e as Error).message, 'error'); }
    finally { setActing(null); }
  }

  async function createUser() {
    if (!email.trim() || password.length < 8) { push('Email valid + password min 8 karakter.', 'error'); return; }
    setCreating(true);
    try {
      await adminFetch('POST', { action: 'create', email: email.trim(), password });
      push('User berbayar dibuat & diaktifkan.', 'success');
      setEmail(''); setPassword('');
      await load();
    } catch (e) { push((e as Error).message, 'error'); }
    finally { setCreating(false); }
  }

  const filtered = users.filter((u) => !q || (u.email || '').toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="col" style={{ gap: 'var(--s-5)', maxWidth: 820 }}>
      <div>
        <h1 style={{ marginBottom: 4 }}>🛠️ Admin</h1>
        <p className="muted" style={{ margin: 0 }}>Aktifkan / cabut akses berbayar, dan buat akun member manual.</p>
      </div>

      {/* Create paid user */}
      <div className="card card-pad col" style={{ gap: 10 }}>
        <h3 style={{ margin: 0 }}>Buat Akun Member (manual)</h3>
        <p className="small muted" style={{ margin: 0 }}>Untuk pembayaran via WA/transfer/marketplace. Akun langsung aktif (Pro).</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <div className="grow" style={{ minWidth: 200 }}><Field label="Email">
            <input className="input" type="email" value={email} autoComplete="off" onChange={(e) => setEmail(e.target.value)} placeholder="member@email.com" />
          </Field></div>
          <div className="grow" style={{ minWidth: 200 }}><Field label="Password (min 8)">
            <input className="input" type="text" value={password} autoComplete="off" onChange={(e) => setPassword(e.target.value)} placeholder="password awal" />
          </Field></div>
        </div>
        <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={createUser} disabled={creating}>
          {creating ? 'Membuat…' : '➕ Buat & Aktifkan'}
        </button>
      </div>

      {/* User list */}
      <div className="card card-pad col" style={{ gap: 12 }}>
        <div className="row between wrap" style={{ gap: 8 }}>
          <h3 style={{ margin: 0 }}>Daftar User ({users.length})</h3>
          <input className="input" style={{ maxWidth: 260 }} placeholder="Cari email…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {loading ? <Spinner label="Memuat…" /> : (
          <div className="col" style={{ gap: 0 }}>
            {filtered.map((u) => (
              <div key={u.id} className="row between wrap" style={{ gap: 8, borderTop: '1px solid var(--border)', padding: '10px 0' }}>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ wordBreak: 'break-all' }}>{u.email || '(tanpa email)'}</strong>
                  <div className="small muted">
                    {u.isPro ? '✅ Aktif (Pro)' : '⛔ Belum bayar'} · daftar {new Date(u.createdAt).toLocaleDateString('id-ID')}
                  </div>
                </div>
                <button
                  className={`btn btn-sm ${u.isPro ? 'btn-danger' : 'btn-primary'}`}
                  onClick={() => toggle(u)}
                  disabled={acting === u.id || isAdminEmail(u.email)}
                  title={isAdminEmail(u.email) ? 'Akun admin (selalu aktif)' : ''}
                >
                  {acting === u.id ? '…' : u.isPro ? 'Cabut' : 'Aktifkan'}
                </button>
              </div>
            ))}
            {filtered.length === 0 && <p className="small muted">Tidak ada user.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
