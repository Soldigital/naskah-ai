import { isCloud, uid, db } from './repo';
import { newId } from '@/store/history';
import type { FontPairing } from '@/lib/export/pdf';
import type { EbookInput, GeneratedEbook, EbookChapterContent } from '@/features/ebook/types';

export type EbookStatus = 'generating' | 'complete';

export interface EbookRecord {
  id: string;
  createdAt: number;
  status: EbookStatus;
  stage: number;
  ebook: GeneratedEbook; // full structure; chapter bodies may be partial while generating
}

const LOCAL_KEY = 'naskah.ebooks.v1';

/* ---------------- local backend ---------------- */
function localList(): EbookRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return JSON.parse(raw) as EbookRecord[];
  } catch { /* ignore */ }
  return [];
}
function localSave(items: EbookRecord[]): void {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, 100))); } catch { /* ignore */ }
}

/* ---------------- row mapping ---------------- */
function toRow(rec: EbookRecord) {
  const e = rec.ebook;
  const i = e.input;
  return {
    user_id: uid(),
    title: e.title,
    topic: i.topic,
    target_reader: i.targetReader,
    page_count: i.pageCount,
    chapter_count: i.chapterCount,
    tone: i.tone,
    author: i.author,
    tagline: i.tagline,
    logo_url: i.logoUrl || null,
    page_size: i.pageSize,
    font_pairing: i.pairing,
    premise: e.premise,
    outline: { intro: e.intro, closing: e.closing, coverImage: e.coverImage, chapters: e.chapters },
    status: rec.status,
    stage: rec.stage,
    updated_at: new Date().toISOString(),
  };
}

function fromRow(row: any): EbookRecord {
  const o = row.outline || {};
  const chapters: EbookChapterContent[] = Array.isArray(o.chapters) ? o.chapters : [];
  const input: EbookInput = {
    title: row.title ?? '',
    topic: row.topic ?? '',
    targetReader: row.target_reader ?? '',
    pageCount: row.page_count ?? 20,
    chapterCount: row.chapter_count ?? chapters.length,
    tone: row.tone ?? 'Profesional',
    author: row.author ?? '',
    tagline: row.tagline ?? '',
    logoUrl: row.logo_url ?? '',
    pageSize: (row.page_size as 'A4' | 'A5') ?? 'A4',
    pairing: (row.font_pairing as FontPairing) ?? 'formal',
  };
  return {
    id: row.id,
    createdAt: row.created_at ? Date.parse(row.created_at) : Date.now(),
    status: (row.status === 'complete' ? 'complete' : 'generating'),
    stage: row.stage ?? 1,
    ebook: {
      title: row.title ?? '',
      premise: row.premise ?? '',
      intro: o.intro ?? '',
      closing: o.closing ?? '',
      coverImage: o.coverImage,
      input,
      chapters,
    },
  };
}

/* ---------------- public API ---------------- */
export async function createEbook(ebook: GeneratedEbook, status: EbookStatus, stage: number): Promise<string> {
  const rec: EbookRecord = { id: newId(), createdAt: Date.now(), status, stage, ebook };
  if (!isCloud()) {
    localSave([rec, ...localList()]);
    return rec.id;
  }
  const { data, error } = await db().from('ebooks').insert(toRow(rec)).select('id').single();
  if (error) throw error;
  return data.id as string;
}

export async function updateEbook(
  id: string,
  patch: { ebook?: GeneratedEbook; status?: EbookStatus; stage?: number },
): Promise<void> {
  if (!isCloud()) {
    const items = localList();
    const idx = items.findIndex((r) => r.id === id);
    if (idx >= 0) {
      items[idx] = {
        ...items[idx],
        ...(patch.ebook ? { ebook: patch.ebook } : {}),
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.stage != null ? { stage: patch.stage } : {}),
      };
      localSave(items);
    }
    return;
  }
  const row: any = { updated_at: new Date().toISOString() };
  if (patch.status) row.status = patch.status;
  if (patch.stage != null) row.stage = patch.stage;
  if (patch.ebook) {
    row.title = patch.ebook.title;
    row.premise = patch.ebook.premise;
    row.outline = { intro: patch.ebook.intro, closing: patch.ebook.closing, coverImage: patch.ebook.coverImage, chapters: patch.ebook.chapters };
  }
  const { error } = await db().from('ebooks').update(row).eq('id', id);
  if (error) throw error;
}

export async function listEbooks(): Promise<EbookRecord[]> {
  if (!isCloud()) return localList();
  const { data, error } = await db()
    .from('ebooks')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(fromRow);
}

export async function deleteEbook(id: string): Promise<void> {
  if (!isCloud()) {
    localSave(localList().filter((r) => r.id !== id));
    return;
  }
  const { error } = await db().from('ebooks').delete().eq('id', id);
  if (error) throw error;
}
