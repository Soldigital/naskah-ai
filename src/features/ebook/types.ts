import type { FontPairing } from '@/lib/export/pdf';

export interface EbookInput {
  title: string;
  topic: string;
  targetReader: string;
  pageCount: number;
  chapterCount: number;
  tone: string;
  author: string;
  tagline: string;
  logoUrl: string;
  pageSize: 'A4' | 'A5';
  pairing: FontPairing;
}

export const EMPTY_EBOOK_INPUT: EbookInput = {
  title: '',
  topic: '',
  targetReader: '',
  pageCount: 20,
  chapterCount: 5,
  tone: 'Profesional',
  author: '',
  tagline: '',
  logoUrl: '',
  pageSize: 'A4',
  pairing: 'formal',
};

export interface OutlineChapter {
  title: string;
  icon: string;        // single emoji used as chapter-opener fallback graphic
  keyword?: string;    // English visual keyword for illustration search
  image?: string;      // resolved illustration URL (Pexels/Pixabay), optional
  subchapters: string[];
}

export interface EbookOutline {
  title: string;
  premise: string;
  intro: string;       // pendahuluan
  closing: string;     // penutup
  coverImage?: string; // resolved cover illustration URL, optional
  chapters: OutlineChapter[];
}

export interface EbookChapterContent extends OutlineChapter {
  body: string;        // markdown
}

export interface GeneratedEbook extends Omit<EbookOutline, 'chapters'> {
  input: EbookInput;
  chapters: EbookChapterContent[];
}

export type EbookStage = 'idle' | 'outline' | 'review' | 'chapters' | 'done';

export const TONES = [
  'Profesional', 'Santai', 'Inspiratif', 'Akademis', 'Persuasif', 'Naratif', 'Religius',
] as const;

export const MAX_CHAPTERS = 12;
