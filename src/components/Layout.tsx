import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useSettings, applyTheme } from '@/store/settings';
import { useSession } from '@/store/session';
import { isAdminEmail } from '@/lib/admin';
import { useDocuments } from '@/store/documents';
import { useSubscription } from '@/store/subscription';
import { useEbooks } from '@/store/ebooks';
import { supabaseEnabled } from '@/lib/supabase';
import { ToastHost } from './ui';

const NAV = [
  { to: '/app', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/app/naskah', label: 'Naskah AI', icon: '✍️' },
  { to: '/app/ebook', label: 'Ebook AI', icon: '📘' },
  { to: '/app/teleprompter', label: 'Teleprompter', icon: '🎬' },
  { to: '/app/template', label: 'Template', icon: '🧩' },
  { to: '/app/riwayat', label: 'Riwayat', icon: '🕘' },
  { to: '/app/tutorial', label: 'Tutorial', icon: '📖' },
  { to: '/app/pro', label: 'Pro', icon: '⭐' },
  { to: '/app/pengaturan', label: 'Pengaturan', icon: '⚙️' },
];

const MOBILE_NAV = NAV.filter((n) =>
  ['/app', '/app/naskah', '/app/teleprompter', '/app/riwayat'].includes(n.to),
);

export default function Layout() {
  const { theme, toggleTheme } = useSettings();
  const { user, signOut } = useSession();
  const { isPro, refresh } = useSubscription();
  const loc = useLocation();
  const navigate = useNavigate();

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => { refresh(); }, [refresh]);

  async function handleSignOut() {
    await signOut();
    useDocuments.getState().reset();
    useSubscription.getState().reset();
    useEbooks.getState().reset();
    navigate('/auth', { replace: true });
  }

  return (
    <div style={{ minHeight: '100%' }}>
      {/* Top bar */}
      <header
        style={{
          height: 'var(--header-h)', position: 'sticky', top: 0, zIndex: 20,
          background: 'var(--surface)', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 var(--s-5)',
        }}
      >
        <div className="row">
          <NavLink to="/app" className="row" style={{ textDecoration: 'none', color: 'var(--text)' }}>
            <span style={{
              width: 28, height: 28, borderRadius: 7, background: 'var(--color-primary)',
              color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800,
            }}>N</span>
            <strong style={{ fontFamily: 'var(--font-heading-modern)' }}>Naskah AI</strong>
          </NavLink>
        </div>
        <div className="row">
          <span className={`badge ${isPro ? 'badge-pro' : 'badge-free'}`}>{isPro ? 'Pro' : 'Free'}</span>
          <button className="btn btn-ghost btn-sm" onClick={toggleTheme} title="Ganti tema">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          {supabaseEnabled && user && (
            <>
              <span className="small muted hide-mobile" title={user.email ?? ''} style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={handleSignOut} title="Keluar">Keluar</button>
            </>
          )}
        </div>
      </header>

      <div style={{ display: 'flex', minHeight: 'calc(100vh - var(--header-h))' }}>
        {/* Sidebar (desktop) */}
        <nav className="sidebar">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `navitem ${isActive ? 'active' : ''}`}
            >
              <span>{n.icon}</span> {n.label}
            </NavLink>
          ))}
          {isAdminEmail(user?.email) && (
            <NavLink to="/app/admin" className={({ isActive }) => `navitem ${isActive ? 'active' : ''}`}>
              <span>🛠️</span> Admin
            </NavLink>
          )}
          <a className="navitem" href="https://t.me/NaskahAI" target="_blank" rel="noopener noreferrer" style={{ marginTop: 'auto' }}>
            <span>💬</span> Support Telegram
          </a>
        </nav>

        {/* Content */}
        <main className="grow" style={{ paddingBottom: 'calc(var(--bottomnav-h) + 12px)' }}>
          <div className="container">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Bottom nav (mobile) */}
      <nav className="bottomnav">
        {MOBILE_NAV.map((n) => {
          const active = n.end ? loc.pathname === n.to : loc.pathname.startsWith(n.to);
          return (
            <NavLink key={n.to} to={n.to} end={n.end} className={`bnav ${active ? 'active' : ''}`}>
              <span style={{ fontSize: 18 }}>{n.icon}</span>
              <span style={{ fontSize: 11 }}>{n.label.replace(' AI', '')}</span>
            </NavLink>
          );
        })}
      </nav>

      <ToastHost />

      <style>{`
        .sidebar {
          width: var(--sidebar-w); flex-shrink: 0; padding: var(--s-4);
          border-right: 1px solid var(--border); background: var(--surface);
          display: flex; flex-direction: column; gap: 4px; position: sticky;
          top: var(--header-h); height: calc(100vh - var(--header-h));
        }
        .navitem {
          display: flex; align-items: center; gap: 10px; padding: 10px 12px;
          border-radius: var(--radius-sm); color: var(--text); font-weight: 500; font-size: 14px;
        }
        .navitem:hover { background: var(--surface-2); text-decoration: none; }
        .navitem.active { background: var(--color-primary-50); color: var(--color-primary); font-weight: 600; }
        .bottomnav { display: none; }
        @media (max-width: 860px) {
          .sidebar { display: none; }
          .hide-mobile { display: none; }
          .bottomnav {
            display: flex; position: fixed; bottom: 0; left: 0; right: 0; z-index: 30;
            height: var(--bottomnav-h); background: var(--surface);
            border-top: 1px solid var(--border); padding-bottom: env(safe-area-inset-bottom);
          }
          .bnav {
            flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
            gap: 2px; color: var(--text-muted); text-decoration: none;
          }
          .bnav.active { color: var(--color-primary); }
        }
      `}</style>
    </div>
  );
}
