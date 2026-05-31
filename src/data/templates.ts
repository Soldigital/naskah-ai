import type { NaskahInput } from '@/features/naskah/types';
import type { EbookInput } from '@/features/ebook/types';

export type TemplateKind = 'naskah' | 'ebook';

export interface Template {
  id: string;
  kind: TemplateKind;
  category: string;     // group label in the UI
  name: string;
  description: string;
  icon: string;
  naskah?: Partial<NaskahInput>;
  ebook?: Partial<EbookInput>;
}

/**
 * Curated starter templates. "Pakai" prefills the matching generator form.
 * Add/edit freely — this is plain data.
 */
export const TEMPLATES: Template[] = [
  // ---------------- Naskah: Dakwah / Religi ----------------
  {
    id: 'n-kultum-singkat', kind: 'naskah', category: 'Dakwah & Religi', icon: '🕌',
    name: 'Kultum 7 Menit', description: 'Kultum singkat penuh hikmah untuk ba’da shalat.',
    naskah: { type: 'Kultum', title: 'Kultum: Syukur dalam Keseharian', topic: 'Pentingnya rasa syukur dan cara mempraktikkannya sehari-hari', audience: 'Jamaah masjid', duration: '7 menit', style: 'Religius', objective: 'Mengajak jamaah lebih bersyukur' },
  },
  {
    id: 'n-khutbah-jumat', kind: 'naskah', category: 'Dakwah & Religi', icon: '📿',
    name: 'Khutbah Jumat', description: 'Kerangka khutbah dua bagian yang rapi.',
    naskah: { type: 'Khutbah', title: 'Khutbah: Menjaga Amanah', topic: 'Makna amanah dalam Islam dan penerapannya', audience: 'Jamaah Jumat', duration: '15 menit', style: 'Religius' },
  },
  {
    id: 'n-ceramah-motivasi', kind: 'naskah', category: 'Dakwah & Religi', icon: '🌙',
    name: 'Ceramah Motivasi', description: 'Ceramah inspiratif yang menggugah.',
    naskah: { type: 'Ceramah', title: 'Bangkit dari Kegagalan', topic: 'Memaknai kegagalan sebagai jalan menuju kesuksesan', audience: 'Remaja & dewasa muda', duration: '20 menit', style: 'Inspiratif' },
  },

  // ---------------- Naskah: Konten Kreator ----------------
  {
    id: 'n-youtube-edukasi', kind: 'naskah', category: 'Konten Kreator', icon: '▶️',
    name: 'Script YouTube Edukasi', description: 'Hook kuat + isi terstruktur + CTA subscribe.',
    naskah: { type: 'YouTube', title: '5 Tips Produktif untuk Pemula', topic: 'Tips meningkatkan produktivitas harian', audience: 'Penonton muda', duration: '8 menit', style: 'Santai', cta: 'Subscribe & nyalakan lonceng' },
  },
  {
    id: 'n-tiktok-hook', kind: 'naskah', category: 'Konten Kreator', icon: '🎵',
    name: 'Script TikTok Viral', description: 'Naskah pendek dengan hook 3 detik.',
    naskah: { type: 'TikTok', title: 'Rahasia Fokus 30 Detik', topic: 'Satu trik cepat agar tetap fokus', audience: 'Gen Z', duration: '30 detik', style: 'Santai', cta: 'Follow untuk tips lainnya' },
  },
  {
    id: 'n-reels-promo', kind: 'naskah', category: 'Konten Kreator', icon: '📸',
    name: 'Instagram Reels Promo', description: 'Reels promosi produk yang menjual.',
    naskah: { type: 'Instagram Reels', title: 'Kenalan dengan Produk Baru', topic: 'Promosi fitur unggulan produk', audience: 'Pengikut Instagram', duration: '45 detik', style: 'Persuasif', cta: 'Cek link di bio' },
  },

  // ---------------- Naskah: Bisnis & Marketing ----------------
  {
    id: 'n-sales-script', kind: 'naskah', category: 'Bisnis & Marketing', icon: '💼',
    name: 'Sales Script', description: 'Naskah closing yang persuasif (AIDA).',
    naskah: { type: 'Sales Script', title: 'Penawaran Spesial', topic: 'Menawarkan produk dengan kerangka AIDA', audience: 'Calon pelanggan', style: 'Persuasif', objective: 'Closing penjualan', cta: 'Pesan sekarang' },
  },
  {
    id: 'n-copywriting-ads', kind: 'naskah', category: 'Bisnis & Marketing', icon: '✍️',
    name: 'Copywriting Iklan', description: 'Copy iklan singkat, tajam, konversi tinggi.',
    naskah: { type: 'Copywriting', title: 'Iklan Produk Unggulan', topic: 'Manfaat utama produk dalam copy singkat', audience: 'Target pasar', style: 'Persuasif', cta: 'Beli hari ini' },
  },
  {
    id: 'n-company-profile', kind: 'naskah', category: 'Bisnis & Marketing', icon: '🏢',
    name: 'Company Profile', description: 'Narasi profil perusahaan yang meyakinkan.',
    naskah: { type: 'Company Profile', title: 'Profil Perusahaan Kami', topic: 'Visi, misi, layanan, dan keunggulan perusahaan', audience: 'Klien & mitra', style: 'Profesional' },
  },
  {
    id: 'n-press-release', kind: 'naskah', category: 'Bisnis & Marketing', icon: '📰',
    name: 'Press Release', description: 'Siaran pers format jurnalistik.',
    naskah: { type: 'Press Release', title: 'Peluncuran Produk Terbaru', topic: 'Pengumuman peluncuran produk dan dampaknya', audience: 'Media & publik', style: 'Formal' },
  },

  // ---------------- Naskah: Acara & Publik ----------------
  {
    id: 'n-mc-formal', kind: 'naskah', category: 'Acara & Publik', icon: '🎤',
    name: 'Script MC Acara Formal', description: 'Susunan MC lengkap dari pembuka hingga penutup.',
    naskah: { type: 'Script MC', title: 'MC Acara Resmi', topic: 'Memandu acara formal dengan rundown', audience: 'Tamu undangan', style: 'Formal' },
  },
  {
    id: 'n-pidato-sambutan', kind: 'naskah', category: 'Acara & Publik', icon: '🗣️',
    name: 'Pidato Sambutan', description: 'Sambutan resmi yang berwibawa.',
    naskah: { type: 'Sambutan', title: 'Sambutan Pembukaan', topic: 'Sambutan pada pembukaan acara', audience: 'Hadirin', duration: '10 menit', style: 'Formal' },
  },

  // ---------------- Naskah: Tulisan ----------------
  {
    id: 'n-artikel-seo', kind: 'naskah', category: 'Tulisan', icon: '📝',
    name: 'Artikel SEO', description: 'Artikel informatif ramah mesin pencari.',
    naskah: { type: 'Artikel', title: 'Panduan Lengkap untuk Pemula', topic: 'Pembahasan topik secara mendalam dan terstruktur', audience: 'Pembaca umum', style: 'Profesional' },
  },
  {
    id: 'n-storytelling', kind: 'naskah', category: 'Tulisan', icon: '📖',
    name: 'Storytelling Brand', description: 'Cerita brand yang menyentuh emosi.',
    naskah: { type: 'Storytelling', title: 'Kisah di Balik Brand Kami', topic: 'Perjalanan dan nilai brand dalam bentuk cerita', audience: 'Pelanggan', style: 'Inspiratif' },
  },

  // ---------------- Ebook ----------------
  {
    id: 'e-bisnis-umkm', kind: 'ebook', category: 'Ebook', icon: '📘',
    name: 'Ebook Panduan Bisnis', description: 'Ebook praktis untuk pelaku UMKM.',
    ebook: { title: 'Panduan Bisnis UMKM Digital', topic: 'Langkah membawa UMKM ke ranah digital', targetReader: 'Pelaku UMKM pemula', tone: 'Profesional', chapterCount: 5, pageCount: 24 },
  },
  {
    id: 'e-self-improvement', kind: 'ebook', category: 'Ebook', icon: '🌟',
    name: 'Ebook Pengembangan Diri', description: 'Ebook motivasi & kebiasaan baik.',
    ebook: { title: 'Membangun Kebiasaan Positif', topic: 'Cara membentuk kebiasaan baik yang bertahan', targetReader: 'Dewasa muda', tone: 'Inspiratif', chapterCount: 6, pageCount: 28 },
  },
  {
    id: 'e-modul-pelatihan', kind: 'ebook', category: 'Ebook', icon: '🎓',
    name: 'Modul Pelatihan', description: 'Materi pelatihan terstruktur.',
    ebook: { title: 'Modul Pelatihan Public Speaking', topic: 'Teknik berbicara di depan umum untuk pemula', targetReader: 'Peserta pelatihan', tone: 'Akademis', chapterCount: 5, pageCount: 30 },
  },
  {
    id: 'e-religi', kind: 'ebook', category: 'Ebook', icon: '🕌',
    name: 'Ebook Religi', description: 'Kumpulan materi keislaman.',
    ebook: { title: 'Kumpulan Kultum Pilihan', topic: 'Materi kultum singkat untuk berbagai kesempatan', targetReader: 'Dai & jamaah', tone: 'Religius', chapterCount: 7, pageCount: 32 },
  },
];

export const TEMPLATE_CATEGORIES: string[] = Array.from(new Set(TEMPLATES.map((t) => t.category)));
