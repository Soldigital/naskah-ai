import { isCloud, uid, db } from './repo';
import { supabase } from '@/lib/supabase';
import { newId } from '@/store/history';

export type ShareKind = 'naskah' | 'ebook';
export type ShareContentType = 'markdown' | 'html';

export interface ShareInput {
  kind: ShareKind;
  title: string;
  content: string;
  contentType: ShareContentType;
  branded: boolean;
}

export interface PublicShare {
  slug: string;
  kind: ShareKind;
  title: string;
  content: string;
  contentType: ShareContentType;
  branded: boolean;
  createdAt: number;
}

/** Publish a self-contained snapshot; returns the public slug. Requires login (cloud). */
export async function publishShare(input: ShareInput): Promise<string> {
  if (!isCloud()) throw new Error('Bagikan butuh login (mode cloud).');
  const slug = newId() + newId().slice(0, 4);
  const { error } = await db().from('shares').insert({
    slug,
    user_id: uid(),
    kind: input.kind,
    title: input.title,
    content: input.content,
    content_type: input.contentType,
    branded: input.branded,
  });
  if (error) throw error;
  return slug;
}

/** Read a public share by slug (works for anonymous visitors via the anon client). */
export async function getPublicShare(slug: string): Promise<PublicShare | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('shares')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error || !data) return null;
  return {
    slug: data.slug,
    kind: data.kind,
    title: data.title ?? '',
    content: data.content ?? '',
    contentType: (data.content_type as ShareContentType) ?? 'markdown',
    branded: data.branded ?? true,
    createdAt: data.created_at ? Date.parse(data.created_at) : Date.now(),
  };
}
