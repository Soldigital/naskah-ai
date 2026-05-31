import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isValidModelId, type Provider } from '@/lib/ai/types';
import type { FontPairing } from '@/lib/export/pdf';

type Theme = 'light' | 'dark';

interface SettingsState {
  theme: Theme;
  provider: Provider;
  model: string;
  defaultLogoUrl: string;
  defaultPairing: FontPairing;
  authorName: string;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setProvider: (p: Provider) => void;
  setModel: (m: string) => void;
  setDefaultLogoUrl: (u: string) => void;
  setDefaultPairing: (p: FontPairing) => void;
  setAuthorName: (n: string) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      provider: 'gemini',
      model: '',
      defaultLogoUrl: '',
      defaultPairing: 'formal',
      authorName: '',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      setProvider: (provider) => set({ provider, model: '' }),
      setModel: (model) => set({ model }),
      setDefaultLogoUrl: (defaultLogoUrl) => set({ defaultLogoUrl }),
      setDefaultPairing: (defaultPairing) => set({ defaultPairing }),
      setAuthorName: (authorName) => set({ authorName }),
    }),
    {
      name: 'naskah.settings',
      // Auto-heal: bersihkan model korup (mis. email ke-autofill) yang sudah tersimpan di perangkat.
      onRehydrateStorage: () => (state) => {
        if (state && state.model && !isValidModelId(state.model)) state.model = '';
      },
    },
  ),
);

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}
