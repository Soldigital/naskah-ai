# 13 — Teleprompter Architecture

A full-screen reader that scrolls naskah text at a controllable speed, with mirroring for physical
teleprompter rigs. The product's differentiator.

## 1. Controls (master prompt)
Play · Pause · Restart · Speed Control · Text Size Control · Fullscreen · Mirror Horizontal ·
Mirror Vertical · Dark Mode · Light Mode. **Export: PDF · TXT.**

## 2. State machine

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Playing: Play
  Playing --> Paused: Pause / tap
  Paused --> Playing: Play / tap
  Playing --> Idle: Restart (scroll to top)
  Paused --> Idle: Restart
  Playing --> Ended: reached bottom
  Ended --> Idle: Restart
```

State (Zustand / `usePrompterState`):
```ts
interface PrompterState {
  status: 'idle' | 'playing' | 'paused' | 'ended';
  speed: number;        // px/sec or lines/min
  fontSize: number;     // px
  mirrorH: boolean;
  mirrorV: boolean;
  theme: 'dark' | 'light';
  fullscreen: boolean;
  text: string;
}
```

## 3. Auto-scroll engine
Use `requestAnimationFrame` for smooth, frame-rate-independent scrolling (not `setInterval`).
```ts
function tick(now: number) {
  const dt = (now - last) / 1000;      // seconds
  el.scrollTop += speed * dt;          // speed in px/sec
  if (atBottom(el)) setStatus('ended');
  else if (status === 'playing') raf = requestAnimationFrame(tick);
}
```
- Speed control adjusts `speed`; text-size adjusts `fontSize` (re-measures scroll height).
- Restart → `scrollTop = 0`, status `idle`.
- **Wake Lock API** keeps the screen awake while playing (mobile); release on pause/exit.
- Tap-anywhere toggles play/pause; spacebar on desktop.

## 4. Mirroring
For beam-splitter rigs / front cameras:
```css
.prompter[data-mirror-h="true"] { transform: scaleX(-1); }
.prompter[data-mirror-v="true"] { transform: scaleY(-1); }
/* combined flips compose */
```
Controls remain readable (apply transform to the text layer only, not the control bar).

## 5. Fullscreen
- Fullscreen API (`requestFullscreen` / `exitFullscreen`) on the prompter container.
- Auto-hide controls after inactivity; reveal on tap/mouse-move.
- Respect safe areas; lock orientation hint on mobile (landscape recommended).

## 6. Theming
Independent dark/light toggle (separate from app theme) — high-contrast defaults (white-on-black default for
filming). Large default font size; generous line-height for readability at distance.

## 7. Sources & integration
- Load text from: a naskah output tab ("Send to Teleprompter"), Riwayat item, or paste.
- Reading-position indicator / center marker line optional.

## 8. Export
- **TXT**: plain text download (`lib/export/txt.ts`).
- **PDF**: single-column readable layout via client-side renderer ([11](11-pdf-generation-architecture.md)).

## 9. Accessibility & performance
- Keyboard: Space (play/pause), R (restart), +/- (speed), ↑/↓ (font size), F (fullscreen).
- `prefers-reduced-motion`: offer manual scroll mode.
- GPU-friendly transforms; avoid layout thrash (transform/opacity only).
- Works offline (no network needed once text is loaded).
