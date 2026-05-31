import { create } from 'zustand';
import { isCloud, uid, db } from '@/lib/data/repo';
import { useSession } from '@/store/session';
import { isAdminEmail } from '@/lib/admin';

export type Plan = 'free' | 'pro';

interface SubscriptionState {
  plan: Plan;
  isPro: boolean;
  loading: boolean;
  loaded: boolean;
  refresh: () => Promise<void>;
  reset: () => void;
}

export const useSubscription = create<SubscriptionState>((set) => ({
  plan: 'free',
  isPro: false,
  loading: false,
  loaded: false,

  refresh: async () => {
    // Admin/creator allowlist → always Pro (works even without a subscriptions row).
    if (isAdminEmail(useSession.getState().user?.email)) {
      set({ plan: 'pro', isPro: true, loaded: true, loading: false });
      return;
    }
    if (!isCloud()) {
      set({ plan: 'free', isPro: false, loaded: true });
      return;
    }
    set({ loading: true });
    try {
      const { data } = await db()
        .from('subscriptions')
        .select('plan,status')
        .eq('user_id', uid())
        .maybeSingle();
      const isPro = data?.plan === 'pro' && data?.status === 'active';
      set({ plan: isPro ? 'pro' : 'free', isPro, loaded: true });
    } catch {
      set({ plan: 'free', isPro: false, loaded: true });
    } finally {
      set({ loading: false });
    }
  },

  reset: () => set({ plan: 'free', isPro: false, loaded: false }),
}));
