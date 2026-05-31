import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { supabaseEnabled } from '@/lib/supabase';
import { useSession } from '@/store/session';
import { Spinner } from '@/components/ui';

/**
 * Gate for /app routes.
 * - Local mode (no Supabase env): always allow (BYOK + local history).
 * - Cloud mode: require a session, else redirect to /auth.
 */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();

  if (!supabaseEnabled) return <>{children}</>;

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spinner label="Memuat…" />
      </div>
    );
  }

  if (!session) return <Navigate to="/auth" replace />;

  return <>{children}</>;
}
