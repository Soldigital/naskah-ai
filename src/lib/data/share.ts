import { isCloud, uid, db } from './repo';
import { supabase } from '@/lib/supabase';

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

/** Row returned by the get_share() database function (migration 0004). */
interface ShareRow {
  slug: string;
  kind: ShareKind;
  title: string | null;
  content: string | null;
  content_type: ShareContentType | null;
  branded: boolean | null;
  created_at: string | null;
}

/** 128 random bits: the link is the only thing protecting a share, so it must not be guessable. */
function newSlug(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Publish a self-contained snapshot; returns the public slug. Requires login (cloud). */
export async function publishShare(input: ShareInput): Promise<string> {
  if (!isCloud()) throw new Error('Bagikan butuh login (mode cloud).');
  const slug = newSlug();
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
    .rpc('get_share', { p_slug: slug })
    .maybeSingle<ShareRow>();
  if (error || !data) return null;
  return {
    slug: data.slug,
    kind: data.kind,
    title: data.title ?? '',
    content: data.content ?? '',
    contentType: data.content_type ?? 'markdown',
    branded: data.branded ?? true,
    createdAt: data.created_at ? Date.parse(data.created_at) : Date.now(),
  };
}

export interface MyShare {
  slug: string;
  kind: ShareKind;
  title: string;
  createdAt: number;
}

/** The signed-in user's own share links, newest first (content is not fetched). */
export async function listMyShares(): Promise<MyShare[]> {
  if (!isCloud()) return [];
  const { data, error } = await db()
    .from('shares')
    .select('slug, kind, title, created_at')
    .eq('user_id', uid())
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    slug: r.slug, kind: r.kind, title: r.title ?? '', createdAt: Date.parse(r.created_at),
  }));
}

/** Revoke a link by deleting its snapshot. The original naskah/ebook is untouched. */
export async function revokeShare(slug: string): Promise<void> {
  const { error } = await db().from('shares').delete().eq('slug', slug).eq('user_id', uid());
  if (error) throw error;
}
