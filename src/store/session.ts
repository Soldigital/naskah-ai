import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, supabaseEnabled } from '@/lib/supabase';

interface SessionState {
  session: Session | null;
  user: User | null;
  loading: boolean;
  /** true while a password-recovery flow is active (user arrived via reset link). */
  recovery: boolean;
  init: () => void;
  signOut: () => Promise<void>;
}

let initialized = false;

export const useSession = create<SessionState>((set) => ({
  session: null,
  user: null,
  loading: supabaseEnabled,
  recovery: false,

  init: () => {
    if (initialized || !supabase) {
      set({ loading: false });
      return;
    }
    initialized = true;

    supabase.auth.getSession().then(({ data }) => {
      set({ session: data.session, user: data.session?.user ?? null, loading: false });
    });

    supabase.auth.onAuthStateChange((event, session) => {
      set({
        session,
        user: session?.user ?? null,
        loading: false,
        recovery: event === 'PASSWORD_RECOVERY' ? true : session ? false : false,
      });
    });
  },

  signOut: async () => {
    await supabase?.auth.signOut();
    set({ session: null, user: null, recovery: false });
  },
}));
