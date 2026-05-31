import { useRef, useState } from 'react';
import { generateStream, configFor, aiErrorMessage, sleep } from '@/lib/ai';
import { extractJson } from '@/lib/json';
import { useSettings } from '@/store/settings';
import { useToast } from '@/components/ui';
import { useSubscription } from '@/store/subscription';
import { createEbook, updateEbook, type EbookRecord } from '@/lib/data/ebooks';
import { useEbooks } from '@/store/ebooks';
import { searchImage } from '@/lib/data/images';
import { EBOOK_SYSTEM, outlinePrompt, chapterPrompt } from './prompts';
import {
  MAX_CHAPTERS,
  type EbookInput, type EbookOutline, type EbookChapterContent, type GeneratedEbook, type EbookStage,
} from './types';

function snapshot(outline: EbookOutline, chapters: EbookChapterContent[], input: EbookInput): GeneratedEbook {
  return {
    title: outline.title,
    premise: outline.premise,
    intro: outline.intro,
    closing: outline.closing,
    coverImage: outline.coverImage,
    input,
    chapters,
  };
}

/** Best-effort: resolve cover + per-chapter illustration URLs (Pexels/Pixabay). */
async function enrichImages(outline: EbookOutline, input: EbookInput): Promise<EbookOutline> {
  try {
    const coverQuery = `${input.topic} ${input.title}`.trim();
    const [cover, ...chapterImgs] = await Promise.all([
      outline.coverImage ? Promise.resolve(outline.coverImage) : searchImage(coverQuery, 'portrait'),
      ...outline.chapters.map((c) =>
        c.image ? Promise.resolve(c.image) : searchImage((c.keyword || c.title || input.topic), 'landscape')),
    ]);
    return {
      ...outline,
      coverImage: cover || outline.coverImage,
      chapters: outline.chapters.map((c, i) => ({ ...c, image: chapterImgs[i] || c.image })),
    };
  } catch {
    return outline;
  }
}

const refreshLibrary = () => { useEbooks.getState().load(true).catch(() => {}); };

export function useEbookGenerate() {
  const { provider, model } = useSettings();
  const push = useToast((s) => s.push);

  const [stage, setStage] = useState<EbookStage>('idle');
  const [outline, setOutline] = useState<EbookOutline | null>(null);
  const [chapters, setChapters] = useState<EbookChapterContent[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [busy, setBusy] = useState(false);
  const [ebook, setEbook] = useState<GeneratedEbook | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const ebookIdRef = useRef<string | null>(null);

  function cancel() {
    abortRef.current?.abort();
    setBusy(false);
  }

  function reset() {
    cancel();
    setStage('idle');
    setOutline(null);
    setChapters([]);
    setEbook(null);
    setProgress({ current: 0, total: 0 });
    ebookIdRef.current = null;
  }

  /** Stage 1: structure. Pro-only. Returns true if it started. */
  async function generateOutline(input: EbookInput): Promise<boolean> {
    if (busy) return false;
    if (!useSubscription.getState().isPro) {
      push('Fitur Ebook AI khusus Pro. Upgrade untuk mulai membuat ebook.', 'error');
      return false;
    }

    setBusy(true);
    setStage('outline');
    setEbook(null);
    setChapters([]);
    ebookIdRef.current = null;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const raw = await generateStream(configFor(provider, model || undefined), {
        system: EBOOK_SYSTEM,
        prompt: outlinePrompt(input),
        signal: ctrl.signal,
        temperature: 0.7,
      });
      const parsed = extractJson<EbookOutline>(raw);
      if (!parsed?.chapters?.length) throw new Error('Struktur AI tidak valid.');
      parsed.chapters = parsed.chapters.slice(0, MAX_CHAPTERS).map((c) => ({
        title: c.title || 'Bab',
        icon: c.icon || '📖',
        keyword: c.keyword || c.title || '',
        subchapters: Array.isArray(c.subchapters) ? c.subchapters : [],
      }));
      setOutline(parsed);
      setStage('review');

      // Persist draft (best-effort) so it survives refresh / can be resumed.
      try {
        const draft = snapshot(parsed, parsed.chapters.map((c) => ({ ...c, body: '' })), input);
        ebookIdRef.current = await createEbook(draft, 'generating', 1);
        refreshLibrary();
      } catch {
        ebookIdRef.current = null;
      }
      return true;
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') push('Dibatalkan.');
      else if (e instanceof SyntaxError) push('AI tidak mengembalikan JSON valid. Coba lagi.', 'error');
      else push(aiErrorMessage(e), 'error');
      setStage('idle');
      return false;
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  /** Stage 2: chapter bodies (sequential, streamed). Supports resume via opts. */
  async function generateBody(
    input: EbookInput,
    current: EbookOutline,
    opts?: { fromIndex?: number; existing?: EbookChapterContent[]; ebookId?: string },
  ) {
    if (busy || !current) return;
    setBusy(true);
    setStage('chapters');
    if (opts?.ebookId) ebookIdRef.current = opts.ebookId;
    const id = ebookIdRef.current;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const total = current.chapters.length;
    const from = Math.max(0, Math.min(opts?.fromIndex ?? 0, total));
    const built: EbookChapterContent[] = current.chapters.map((c, i) =>
      opts?.existing?.[i] ? { ...c, body: opts.existing[i].body || '' } : { ...c, body: '' });
    setChapters(built);
    setProgress({ current: from, total });

    // Resolve illustrations (best-effort; failures fall back to emoji/gradient).
    try {
      const enriched = await enrichImages(current, input);
      current = enriched;
      setOutline(enriched);
      for (let i = 0; i < built.length; i++) {
        built[i].image = enriched.chapters[i]?.image ?? built[i].image;
      }
      setChapters([...built]);
    } catch { /* keep going without images */ }

    try {
      for (let i = from; i < total; i++) {
        setProgress({ current: i + 1, total });
        let acc = '';
        await generateStream(configFor(provider, model || undefined), {
          system: EBOOK_SYSTEM,
          prompt: chapterPrompt(input, current, current.chapters[i], i),
          signal: ctrl.signal,
          temperature: 0.8,
          onDelta: (d) => {
            acc += d;
            setChapters((prev) => {
              const next = [...prev];
              next[i] = { ...next[i], body: acc };
              return next;
            });
          },
        });
        built[i].body = acc;
        if (id) {
          try { await updateEbook(id, { ebook: snapshot(current, built, input), stage: i + 1 }); } catch { /* keep going */ }
        }
        // Jeda kecil antar bab agar tidak menembak burst (anti rate-limit).
        if (i < total - 1) await sleep(700, ctrl.signal);
      }

      const finished = snapshot(current, built, input);
      setEbook(finished);
      setStage('done');
      if (id) {
        try { await updateEbook(id, { ebook: finished, status: 'complete', stage: total }); } catch { /* ignore */ }
      }
      refreshLibrary();
      push('Ebook selesai dibuat! 🎉', 'success');
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') push('Dibatalkan — progres tersimpan.');
      else push(aiErrorMessage(e), 'error');
      setStage('review');
      refreshLibrary();
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  /** Open a completed ebook for preview/export. */
  function openEbook(record: EbookRecord) {
    ebookIdRef.current = record.id;
    setEbook(record.ebook);
    setStage('done');
  }

  /** Continue an unfinished ebook from its first empty chapter. */
  function resumeEbook(record: EbookRecord) {
    const e = record.ebook;
    const current: EbookOutline = {
      title: e.title, premise: e.premise, intro: e.intro, closing: e.closing, chapters: e.chapters,
    };
    setOutline(current);
    ebookIdRef.current = record.id;
    const firstEmpty = e.chapters.findIndex((c) => !c.body || c.body.trim().length < 20);
    if (firstEmpty < 0) { openEbook(record); return; }
    generateBody(e.input, current, { fromIndex: firstEmpty, existing: e.chapters, ebookId: record.id });
  }

  return {
    stage, outline, setOutline, chapters, progress, busy, ebook,
    generateOutline, generateBody, openEbook, resumeEbook, cancel, reset,
  };
}
