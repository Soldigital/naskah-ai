import { create } from 'zustand';

interface PrompterSource {
  text: string;
  title: string;
  setSource: (title: string, text: string) => void;
}

/** Ephemeral hand-off of text from the Naskah/History pages to the Teleprompter. */
export const usePrompterSource = create<PrompterSource>((set) => ({
  text: '',
  title: '',
  setSource: (title, text) => set({ title, text }),
}));
