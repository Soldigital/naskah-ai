import { useState } from 'react';
import type { PortfolioItem } from '@/data/portfolio';

/**
 * Portfolio cover, aspect ratio 4:5.
 * Uses item.coverUrl (.jpg) when available; on missing/error falls back to a
 * gradient placeholder so the layout looks complete before real covers are added.
 */
export default function PortfolioCover({ item }: { item: PortfolioItem }) {
  const [errored, setErrored] = useState(false);
  const showImage = item.coverUrl && !errored;

  if (showImage) {
    return (
      <div style={{ aspectRatio: '4 / 5', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
        <img
          src={item.coverUrl}
          alt={item.title}
          onError={() => setErrored(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        aspectRatio: '4 / 5',
        borderRadius: 'var(--radius)',
        background: `linear-gradient(150deg, ${item.accent}, ${item.accent}cc 55%, #0f172a)`,
        color: '#fff',
        padding: 'var(--s-5)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <span style={{
          fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em',
          background: 'rgba(255,255,255,.2)', padding: '4px 10px', borderRadius: 999,
        }}>{item.type}</span>
        <span style={{ fontWeight: 800, opacity: .85 }}>N</span>
      </div>
      <div>
        <div style={{ height: 3, width: 44, background: 'rgba(255,255,255,.7)', marginBottom: 12, borderRadius: 2 }} />
        <h3 style={{ fontFamily: 'var(--font-heading-modern)', color: '#fff', fontSize: 20, lineHeight: 1.25, margin: 0 }}>
          {item.title}
        </h3>
      </div>
      <div style={{ fontSize: 12, opacity: .85 }}>Naskah AI &amp; Ebook Generator</div>
    </div>
  );
}
