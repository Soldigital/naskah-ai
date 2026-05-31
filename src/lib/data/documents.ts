import { isCloud, uid, db } from './repo';
import { newId, type HistoryItem, type NaskahOutputs, type NewDoc } from '@/store/history';

const LOCAL_KEY = 'naskah.docs.v1';
const LEGACY_KEY = 'naskah.history'; // old zustand-persist store

/* ---------------- local storage backend ---------------- */
function localList(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return JSON.parse(raw) as HistoryItem[];
    // one-time migration from the legacy persisted store
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      const items: HistoryItem[] = parsed?.state?.items ?? [];
      if (items.length) localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
      return items;
    }
  } catch {
    /* ignore */
  }
  return [];
}

function localSave(items: HistoryItem[]): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, 300)));
  } catch {
    /* ignore */
  }
}

/* ---------------- row mapping ---------------- */
function fromRow(row: any): HistoryItem {
  return {
    id: row.id,
    kind: 'naskah',
    type: row.type,
    title: row.title ?? 'Tanpa Judul',
    createdAt: row.created_at ? Date.parse(row.created_at) : Date.now(),
    provider: row.provider ?? '',
    outputs: (row.outputs ?? {}) as NaskahOutputs,
    meta: row.logo_url ? { logoUrl: row.logo_url } : undefined,
  };
}

/* ---------------- public API ---------------- */
export async function listDocuments(): Promise<HistoryItem[]> {
  if (!isCloud()) return localList();
  const { data, error } = await db()
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(fromRow);
}

export async function createDocument(doc: NewDoc): Promise<HistoryItem> {
  if (!isCloud()) {
    const item: HistoryItem = {
      ...doc,
      kind: 'naskah',
      id: newId(),
      createdAt: Date.now(),
    };
    localSave([item, ...localList()]);
    return item;
  }

  const { data, error } = await db()
    .from('documents')
    .insert({
      user_id: uid(),
      type: doc.type,
      title: doc.title,
      outputs: doc.outputs,
      provider: doc.provider,
      logo_url: doc.meta?.logoUrl ?? null,
    })
    .select('*')
    .single();
  if (error) throw error;
  return fromRow(data);
}

export async function deleteDocument(id: string): Promise<void> {
  if (!isCloud()) {
    localSave(localList().filter((i) => i.id !== id));
    return;
  }
  const { error } = await db().from('documents').delete().eq('id', id);
  if (error) throw error;
}

export async function clearDocuments(): Promise<void> {
  if (!isCloud()) {
    localSave([]);
    return;
  }
  const { error } = await db().from('documents').delete().eq('user_id', uid());
  if (error) throw error;
}
