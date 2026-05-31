// Portfolio showcase — 4 contoh ebook di landing page.
// Cover memakai placeholder .jpg rasio 4:5 di public/portfolio/ (ganti dengan gambar asli nanti).
// Bila file gambar belum ada, PortfolioCover otomatis menampilkan placeholder gradien.

export interface PortfolioItem {
  id: string;
  title: string;
  subtitle: string;
  type: string;        // label kecil di cover
  accent: string;      // warna fallback gradien
  accessUrl: string;   // link akses ebook
  coverUrl?: string;   // gambar cover 4:5 (.jpg)
}

export const PORTFOLIO: PortfolioItem[] = [
  {
    id: 'p1',
    title: 'Ebook Nusantara 1',
    subtitle: 'Contoh ebook profesional yang dibuat dengan Naskah AI.',
    type: 'Ebook',
    accent: '#4f46e5',
    coverUrl: '/portfolio/PROMPT ANATOMY_1.png',
    accessUrl: 'https://s.id/PorfolioEbookNusa1',
  },
  {
    id: 'p2',
    title: 'Ebook Nusantara 2',
    subtitle: 'Contoh ebook profesional yang dibuat dengan Naskah AI.',
    type: 'Ebook',
    accent: '#0ea5e9',
    coverUrl: '/portfolio/PROMPT ANATOMY_2.png',
    accessUrl: 'https://s.id/PorfolioEbookNusa2',
  },
  {
    id: 'p3',
    title: 'Ebook Nusantara 3',
    subtitle: 'Contoh ebook profesional yang dibuat dengan Naskah AI.',
    type: 'Ebook',
    accent: '#16a34a',
    coverUrl: '/portfolio/PROMPT ANATOMY_3.png',
    accessUrl: 'https://s.id/PorfolioEbookNusa3',
  },
  {
    id: 'p4',
    title: 'Ebook Nusantara 4',
    subtitle: 'Contoh ebook profesional yang dibuat dengan Naskah AI.',
    type: 'Ebook',
    accent: '#db2777',
    coverUrl: '/portfolio/PROMPT ANATOMY_5.png',
    accessUrl: 'https://s.id/PorfolioEbookNusa4',
  },
];
