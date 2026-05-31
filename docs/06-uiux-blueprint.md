# 06 — UI/UX Blueprint

**Mobile-first**, modern, fast. Clean, content-focused, with a confident brand. Light + dark mode.

## 1. Design principles
- **Mobile-first**: design at 360–414px first, scale up. Bottom nav on mobile, sidebar on desktop.
- **One primary action per screen**: the Generate / Export / Play button is always obvious.
- **Progressive disclosure**: advanced options collapsed by default.
- **Never a blank page**: templates + examples seed every empty state.
- **Perceived speed**: streaming output, skeletons, staged progress.
- **Accessible**: WCAG AA contrast, keyboard nav, focus rings, reduced-motion respect.

## 2. Design tokens

```css
:root {
  /* Brand */
  --color-primary: #4f46e5;        /* indigo */
  --color-primary-600: #4338ca;
  --color-accent: #06b6d4;         /* cyan */
  --color-success: #16a34a;
  --color-warning: #d97706;
  --color-danger: #dc2626;

  /* Light theme surfaces */
  --bg: #ffffff;
  --bg-subtle: #f8fafc;
  --surface: #ffffff;
  --border: #e2e8f0;
  --text: #0f172a;
  --text-muted: #64748b;

  /* Spacing scale (4px base) */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px;
  --s-5: 24px; --s-6: 32px; --s-7: 48px; --s-8: 64px;

  /* Radius / shadow */
  --radius: 12px; --radius-sm: 8px; --radius-lg: 20px;
  --shadow-sm: 0 1px 2px rgba(0,0,0,.06);
  --shadow-md: 0 4px 16px rgba(0,0,0,.08);

  /* Typography (UI) */
  --font-ui: 'Inter', system-ui, sans-serif;
  --font-heading-modern: 'Montserrat', sans-serif;
  --font-heading-formal: 'Merriweather', serif;
  --font-body-formal: 'Source Serif Pro', serif;
}

[data-theme="dark"] {
  --bg: #0b1020; --bg-subtle: #0f172a; --surface: #131a2b;
  --border: #1e293b; --text: #e2e8f0; --text-muted: #94a3b8;
}
```

## 3. Type scale (UI)
| Token | Size / line-height | Use |
|-------|--------------------|-----|
| display | 32/40 | landing hero |
| h1 | 24/32 | page title |
| h2 | 20/28 | section |
| h3 | 16/24 | card title |
| body | 15/24 | default |
| small | 13/20 | meta |
| caption | 12/16 | labels |

> **Document font pairings** (for generated PDFs, distinct from UI font):
> - **Formal / Buku / Sastra:** Heading = Merriweather, Body = Source Serif Pro.
> - **Modern / Bisnis:** Heading = Montserrat, Body = Inter.
> Full print specs in [11-pdf-generation-architecture.md](11-pdf-generation-architecture.md).

## 4. Layout
- **Mobile:** top app bar (logo, plan badge, avatar) + bottom tab bar (Dashboard, Naskah, Ebook, Teleprompter, More).
- **Tablet/Desktop:** left sidebar nav (all 8 menu items) + top bar; content max-width ~960px for forms, full-bleed for teleprompter/preview.
- **Safe areas** respected (notches, home indicator).

## 5. Core component inventory
- **Navigation:** Sidebar, BottomTabBar, TopBar, Breadcrumb.
- **Forms:** TextField, Textarea, Select (+ custom "Other" entry), UrlField (with validation state), Slider (speed/size), Toggle, SegmentedControl (A4/A5, font pairing, light/dark).
- **Generation:** TypePicker (chips grid), GenerateButton (with quota state), StreamingOutput, OutputTabs, StageProgress (ebook), RegenerateMenu.
- **Display:** Card, Tabs, Modal/Sheet (mobile bottom sheet), Toast, EmptyState, Skeleton, Badge (Free/Pro), QuotaMeter.
- **Teleprompter:** PrompterView, ControlBar, MirrorToggle, FullscreenButton.
- **Preview:** PdfPreview, EbookPreview, LogoBadge.

## 6. Key screen patterns
- **Generator screens** = 3 zones: (1) config (type + form), (2) action (Generate + quota), (3) result (tabs/preview + export). On mobile these stack; on desktop config left, result right.
- **Teleprompter** = full-screen takeover with auto-hiding controls.
- **Empty states** always offer "Start from template".

## 7. Theming
- Light/dark via `data-theme` on `<html>`; persisted to `profiles`/localStorage; respects `prefers-color-scheme` on first load.
- Teleprompter has its own independent dark/light toggle (separate from app theme).

## 8. Motion
- Subtle (150–250ms ease), respect `prefers-reduced-motion`.
- Streaming text fades in; stage progress animates checkmarks.

## 9. Accessibility checklist
- Contrast ≥ 4.5:1 body, 3:1 large.
- All interactive elements keyboard-reachable + visible focus.
- Form fields labeled + error text linked via `aria-describedby`.
- Teleprompter controls reachable; provide pause via spacebar/tap anywhere.
- Reduced motion disables auto-scroll easing jumps.

## 10. Localization
- Default **Indonesian** UI, English-ready (i18n keys from day one). Generated *content* language is user-controlled via Gaya Bahasa / explicit language selector.
