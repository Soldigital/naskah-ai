export const NASKAH_TYPES = [
  'Pidato', 'Sambutan', 'Kultum', 'Ceramah', 'Khutbah', 'Script MC', 'Seminar',
  'Webinar', 'Podcast', 'YouTube', 'TikTok', 'Instagram Reels', 'YouTube Shorts',
  'Copywriting', 'Sales Script', 'Company Profile', 'Press Release', 'Artikel',
  'Blog', 'Storytelling', 'Other',
] as const;

export type NaskahType = (typeof NASKAH_TYPES)[number];

export const STYLES = [
  'Formal', 'Santai', 'Persuasif', 'Inspiratif', 'Religius', 'Humoris', 'Profesional', 'Other',
] as const;

export interface NaskahInput {
  type: NaskahType;
  customType: string;
  title: string;
  topic: string;
  audience: string;
  duration: string;
  style: string;
  customStyle: string;
  objective: string;
  cta: string;
  logoUrl: string;
}

export const EMPTY_INPUT: NaskahInput = {
  type: 'Pidato',
  customType: '',
  title: '',
  topic: '',
  audience: '',
  duration: '',
  style: 'Formal',
  customStyle: '',
  objective: '',
  cta: '',
  logoUrl: '',
};

export type OutputVariant = 'lengkap' | 'outline' | 'highlight' | 'ringkas' | 'panjang';

export const OUTPUT_TABS: { id: OutputVariant; label: string }[] = [
  { id: 'lengkap', label: 'Naskah Lengkap' },
  { id: 'outline', label: 'Outline' },
  { id: 'highlight', label: 'Highlight Point' },
  { id: 'ringkas', label: 'Versi Ringkas' },
  { id: 'panjang', label: 'Versi Panjang' },
];
