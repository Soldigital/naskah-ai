import { useEffect, useRef, useState, useCallback } from 'react';
import { usePrompterSource } from '@/store/prompter';
import { downloadTxt } from '@/lib/export/txt';
import { printToPdf } from '@/lib/export/pdf';

type Status = 'idle' | 'playing' | 'paused' | 'ended';

export default function TeleprompterPage() {
  const source = usePrompterSource();
  const [text, setText] = useState(source.text);
  const [title, setTitle] = useState(source.title || 'Teleprompter');
  const [status, setStatus] = useState<Status>('idle');
  const [speed, setSpeed] = useState(60); // px/sec
  const [fontSize, setFontSize] = useState(40);
  const [mirrorH, setMirrorH] = useState(false);
  const [mirrorV, setMirrorV] = useState(false);
  const [dark, setDark] = useState(true);
  const [editing, setEditing] = useState(!source.text);

  const scrollRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>();
  const lastRef = useRef<number>(0);
  const wakeRef = useRef<{ release(): Promise<void> } | null>(null);

  useEffect(() => {
    if (source.text) { setText(source.text); setTitle(source.title || 'Teleprompter'); setEditing(false); }
  }, [source.text, source.title]);

  const stopRaf = () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); rafRef.current = undefined; };

  const tick = useCallback((now: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const dt = (now - lastRef.current) / 1000;
    lastRef.current = now;
    el.scrollTop += speed * dt;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) {
      setStatus('ended');
      stopRaf();
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [speed]);

  // drive the animation loop based on status
  useEffect(() => {
    if (status === 'playing') {
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
      // wake lock (best-effort; not in all browsers)
      const wl = (navigator as any).wakeLock;
      wl?.request('screen').then((sentinel: any) => { wakeRef.current = sentinel; }).catch(() => {});
    } else {
      stopRaf();
      wakeRef.current?.release().catch(() => {});
      wakeRef.current = null;
    }
    return stopRaf;
  }, [status, tick]);

  const play = () => setStatus('playing');
  const pause = () => setStatus('paused');
  const toggle = () => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'));
  const restart = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setStatus('idle');
  };

  const fullscreen = () => {
    const el = document.getElementById('prompter-stage');
    if (!document.fullscreenElement) el?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editing) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      else if (e.key === 'r' || e.key === 'R') restart();
      else if (e.key === '+' || e.key === '=') setSpeed((s) => Math.min(300, s + 10));
      else if (e.key === '-') setSpeed((s) => Math.max(10, s - 10));
      else if (e.key === 'ArrowUp') setFontSize((f) => Math.min(120, f + 4));
      else if (e.key === 'ArrowDown') setFontSize((f) => Math.max(16, f - 4));
      else if (e.key === 'f' || e.key === 'F') fullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing]);

  if (editing) {
    return (
      <div className="col" style={{ gap: 'var(--s-4)' }}>
        <div><h1>Teleprompter</h1><p className="muted">Tempel atau ketik teks, lalu mulai.</p></div>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul" />
        <textarea className="textarea" style={{ minHeight: 280 }} value={text}
          onChange={(e) => setText(e.target.value)} placeholder="Tempel naskah di sini…" />
        <div className="row">
          <button className="btn btn-primary" disabled={!text.trim()} onClick={() => setEditing(false)}>▶️ Mulai Teleprompter</button>
        </div>
      </div>
    );
  }

  return (
    <div className="col" style={{ gap: 'var(--s-3)' }}>
      <div className="row between wrap">
        <h1 style={{ margin: 0 }}>{title}</h1>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
          <button className="btn btn-sm" onClick={() => downloadTxt(title, text)}>⬇️ TXT</button>
          <button className="btn btn-sm" onClick={() => printToPdf({ title, markdown: text })}>🖨️ PDF</button>
        </div>
      </div>

      {/* Stage */}
      <div id="prompter-stage" style={{ position: 'relative', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div
          ref={scrollRef}
          onClick={toggle}
          style={{
            height: '60vh', overflow: 'hidden', padding: '20% 8%',
            background: dark ? '#000' : '#fff', color: dark ? '#fff' : '#000',
            transform: `${mirrorH ? 'scaleX(-1)' : ''} ${mirrorV ? 'scaleY(-1)' : ''}`.trim() || undefined,
            cursor: 'pointer',
          }}
        >
          <div style={{ fontSize, lineHeight: 1.6, fontWeight: 600, whiteSpace: 'pre-wrap', textAlign: 'center' }}>
            {text}
          </div>
        </div>
        {/* center marker */}
        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 2, background: 'rgba(79,70,229,.5)', pointerEvents: 'none' }} />
        {status !== 'playing' && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
            <span style={{ background: 'rgba(0,0,0,.5)', color: '#fff', padding: '8px 16px', borderRadius: 999, fontSize: 14 }}>
              {status === 'ended' ? 'Selesai — tekan Restart' : 'Tap / Space untuk mulai'}
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="card card-pad col" style={{ gap: 'var(--s-3)' }}>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn btn-primary" onClick={play} disabled={status === 'playing'}>▶️ Play</button>
          <button className="btn" onClick={pause} disabled={status !== 'playing'}>⏸️ Pause</button>
          <button className="btn" onClick={restart}>⏮️ Restart</button>
          <button className="btn" onClick={fullscreen}>⛶ Fullscreen</button>
          <button className={`btn ${mirrorH ? 'btn-primary' : ''}`} onClick={() => setMirrorH((v) => !v)}>↔️ Mirror H</button>
          <button className={`btn ${mirrorV ? 'btn-primary' : ''}`} onClick={() => setMirrorV((v) => !v)}>↕️ Mirror V</button>
          <button className="btn" onClick={() => setDark((v) => !v)}>{dark ? '☀️ Light' : '🌙 Dark'}</button>
        </div>
        <div className="row wrap" style={{ gap: 'var(--s-5)' }}>
          <label className="col" style={{ gap: 4, flex: 1, minWidth: 180 }}>
            <span className="small muted">Kecepatan: {speed} px/s</span>
            <input type="range" min={10} max={300} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
          </label>
          <label className="col" style={{ gap: 4, flex: 1, minWidth: 180 }}>
            <span className="small muted">Ukuran teks: {fontSize}px</span>
            <input type="range" min={16} max={120} value={fontSize} onChange={(e) => setFontSize(+e.target.value)} />
          </label>
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          Pintasan: Space play/pause · R restart · +/- kecepatan · ↑/↓ ukuran · F fullscreen
        </p>
      </div>
    </div>
  );
}
