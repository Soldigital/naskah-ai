import { useEffect, type ReactNode } from 'react';
import { supabaseEnabled } from '@/lib/supabase';
import { useSubscription } from '@/store/subscription';
import { Spinner } from '@/components/ui';
import AccessGate from '@/features/billing/AccessGate';

/**
 * Paywall: only PAID (Pro) accounts may enter /app. Runs after RequireAuth
 * (so a session exists). Non-Pro users see the AccessGate (buy screen) instead
 * of the app. Admins pass via the email allowlist in useSubscription.refresh().
 */
export default function RequirePaid({ children }: { children: ReactNode }) {
  const { isPro, loaded, refresh } = useSubscription();

  useEffect(() => {
    refresh();
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);

  // Local mode (no Supabase) has no payments — don't lock out.
  if (!supabaseEnabled) return <>{children}</>;

  if (!loaded) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spinner label="Memeriksa akses…" />
      </div>
    );
  }

  if (isPro) return <>{children}</>;
  return <AccessGate />;
}
