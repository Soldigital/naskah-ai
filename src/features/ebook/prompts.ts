import type { EbookInput, EbookOutline, OutlineChapter } from './types';

export const EBOOK_SYSTEM =
  'Anda adalah penulis & editor ebook profesional berbahasa Indonesia. Anda menghasilkan struktur dan ' +
  'naskah yang runtut, kaya, dan enak dibaca. Patuhi format yang diminta dengan ketat.';

/** Stage 1 — structure as STRICT JSON. */
export function outlinePrompt(input: EbookInput): string {
  return [
    'Buat STRUKTUR sebuah ebook berdasarkan brief berikut.',
    '',
    `Judul (boleh diperbaiki): ${input.title}`,
    `Topik: ${input.topic}`,
    input.targetReader && `Target pembaca: ${input.targetReader}`,
    `Tone: ${input.tone}`,
    `Jumlah bab: ${input.chapterCount}`,
    '',
    'Keluarkan HANYA JSON valid (tanpa teks lain, tanpa code fence) dengan bentuk persis:',
    '{',
    '  "title": "judul final ebook",',
    '  "premise": "1-2 kalimat premis/janji buku",',
    '  "intro": "paragraf pendahuluan (4-6 kalimat)",',
    '  "closing": "paragraf penutup (3-5 kalimat)",',
    '  "chapters": [',
    '    { "title": "judul bab", "icon": "satu emoji relevan", "keyword": "1-3 kata kunci visual dalam Bahasa Inggris untuk pencarian ilustrasi/foto", "subchapters": ["sub-bab 1", "sub-bab 2", "sub-bab 3"] }',
    '  ]',
    '}',
    '',
    `Buat tepat ${input.chapterCount} bab. Setiap bab punya 2-4 sub-bab. Gunakan Bahasa Indonesia.`,
  ].filter(Boolean).join('\n');
}

/** Stage 2 — one chapter body in Markdown. */
export function chapterPrompt(
  input: EbookInput,
  outline: EbookOutline,
  chapter: OutlineChapter,
  index: number,
): string {
  const wordsPerChapter = Math.max(
    400,
    Math.round((input.pageCount * 350) / Math.max(1, outline.chapters.length)),
  );
  return [
    `Tulis ISI lengkap untuk BAB ${index + 1} dari ebook berjudul "${outline.title}".`,
    `Premis buku: ${outline.premise}`,
    input.targetReader && `Target pembaca: ${input.targetReader}`,
    `Tone: ${input.tone}`,
    '',
    `Judul bab: ${chapter.title}`,
    `Sub-bab yang harus dibahas: ${chapter.subchapters.join('; ')}`,
    '',
    `Panjang sekitar ${wordsPerChapter} kata. Gunakan heading "## " untuk tiap sub-bab. ` +
      'Tulis paragraf yang mengalir, sertakan contoh/analogi bila relevan. ' +
      'Jangan ulang judul bab sebagai heading. Keluarkan HANYA isi bab dalam Markdown (Bahasa Indonesia).',
  ].filter(Boolean).join('\n');
}
