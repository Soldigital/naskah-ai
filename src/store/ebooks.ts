import { create } from 'zustand';
import { listEbooks, deleteEbook, type EbookRecord } from '@/lib/data/ebooks';

interface EbooksState {
  items: EbookRecord[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  load: (force?: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
  reset: () => void;
}

export const useEbooks = create<EbooksState>((set, get) => ({
  items: [],
  loading: false,
  loaded: false,
  error: null,

  load: async (force = false) => {
    if (get().loading) return;
    if (get().loaded && !force) return;
    set({ loading: true, error: null });
    try {
      set({ items: await listEbooks(), loaded: true });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },

  remove: async (id) => {
    await deleteEbook(id);
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
  },

  reset: () => set({ items: [], loaded: false, error: null }),
}));
