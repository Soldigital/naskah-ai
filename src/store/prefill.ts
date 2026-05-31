import { create } from 'zustand';
import type { NaskahInput } from '@/features/naskah/types';
import type { EbookInput } from '@/features/ebook/types';

/**
 * Ephemeral hand-off of template values to the Naskah / Ebook forms.
 * Set by TemplatesPage, consumed once on the target page's mount.
 */
interface PrefillState {
  naskah: Partial<NaskahInput> | null;
  ebook: Partial<EbookInput> | null;
  setNaskah: (v: Partial<NaskahInput>) => void;
  setEbook: (v: Partial<EbookInput>) => void;
  takeNaskah: () => Partial<NaskahInput> | null;
  takeEbook: () => Partial<EbookInput> | null;
}

export const usePrefill = create<PrefillState>((set, get) => ({
  naskah: null,
  ebook: null,
  setNaskah: (naskah) => set({ naskah }),
  setEbook: (ebook) => set({ ebook }),
  takeNaskah: () => {
    const v = get().naskah;
    if (v) set({ naskah: null });
    return v;
  },
  takeEbook: () => {
    const v = get().ebook;
    if (v) set({ ebook: null });
    return v;
  },
}));
