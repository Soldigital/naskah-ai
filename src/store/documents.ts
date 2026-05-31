import { create } from 'zustand';
import type { HistoryItem, NewDoc } from './history';
import {
  listDocuments, createDocument, deleteDocument, clearDocuments,
} from '@/lib/data/documents';

interface DocsState {
  items: HistoryItem[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  load: (force?: boolean) => Promise<void>;
  add: (doc: NewDoc) => Promise<HistoryItem>;
  remove: (id: string) => Promise<void>;
  clear: () => Promise<void>;
  reset: () => void;
}

export const useDocuments = create<DocsState>((set, get) => ({
  items: [],
  loading: false,
  loaded: false,
  error: null,

  load: async (force = false) => {
    if (get().loading) return;
    if (get().loaded && !force) return;
    set({ loading: true, error: null });
    try {
      const items = await listDocuments();
      set({ items, loaded: true });
    } catch (e) {
      set({ error: (e as Error).message });
    } finally {
      set({ loading: false });
    }
  },

  add: async (doc) => {
    const item = await createDocument(doc);
    set((s) => ({ items: [item, ...s.items] }));
    return item;
  },

  remove: async (id) => {
    await deleteDocument(id);
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
  },

  clear: async () => {
    await clearDocuments();
    set({ items: [] });
  },

  reset: () => set({ items: [], loaded: false, error: null }),
}));
