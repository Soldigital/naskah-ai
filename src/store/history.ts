// Shared document/history types. Storage lives in the data layer
// (src/lib/data/documents.ts) which switches between Supabase (cloud) and
// localStorage (fallback). See src/store/documents.ts for the reactive store.

export interface NaskahOutputs {
  lengkap: string;
  outline: string;
  highlight: string;
  ringkas: string;
  panjang: string;
}

export interface HistoryItem {
  id: string;
  kind: 'naskah';
  type: string;
  title: string;
  createdAt: number;
  provider: string;
  outputs: NaskahOutputs;
  meta?: Record<string, string>;
}

/** Payload for creating a new document (id/createdAt assigned by the store). */
export type NewDoc = Omit<HistoryItem, 'id' | 'createdAt' | 'kind'> & { kind?: 'naskah' };

export function newId(): string {
  return Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}
