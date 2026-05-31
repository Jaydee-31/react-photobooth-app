# react-photobooth

React + Vite photobooth app. Camera capture, template customization, and Epson 4×6 print output.

## Stack

- React 18, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`)
- No router, no state library — all state in `src/App.jsx`
- Canvas-based print rendering in `TemplatePreview` and `PrintManager`

## Dev

```bash
npm run dev      # starts https://localhost:5173 (basic-ssl cert)
npm run build    # production build → dist/
```

Tunnel for mobile testing: `cloudflared tunnel --url http://localhost:5173`

## Project structure

```
src/
  App.jsx                  # root layout, all shared state
  main.jsx                 # React entry point
  index.css                # Tailwind v4 + @theme custom tokens
  constants/index.js       # PRINT_W/H, DEFAULT_TEMPLATE, FILTERS, STICKER_OPTIONS
  utils/index.js           # formatDate, applyFilterToCanvas
  components/
    CameraView.jsx         # live camera feed, shoot sequence
    TemplatePreview.jsx    # canvas preview of the print layout
    TemplateEditor.jsx     # tabbed template customization UI
    PrintManager.jsx       # print/download, generates full-res canvas
    PhotoStatus.jsx        # photo count, progress bar, clear button
    ui/
      Slider.jsx
      ColorPicker.jsx
      Tabs.jsx
      Select.jsx
```

## Tailwind custom tokens (`src/index.css` `@theme`)

| Token | Value | Usage |
|---|---|---|
| `--color-gold` | `#e8c547` | primary accent |
| `--color-gold-bright` | `#f4a500` | gradient end |
| `--color-surface` | `#0a0a0f` | page background |
| `--color-panel` | `#111114` | sidebar / sheet background |
| `--color-panel-active` | `#1a1a24` | active nav item bg |
| `--color-edge` | `#1e1e28` | subtle borders |
| `--color-rim` | `#2a2a3a` | drawer / sheet borders |
| `--color-muted` | `#555555` | secondary text |
| `--color-dim` | `#333333` | disabled / inactive |
| `--color-sub` | `#888888` | tertiary text |
| `--font-sans` | Outfit | body / buttons |
| `--font-mono` | DM Mono | labels / metadata |
| `--font-serif` | DM Serif Display | logo / countdown |

## `pb-*` identifier classes

Every component root and major layout region carries a `pb-*` class for easy targeting in devtools, tests, and CSS overrides. These are non-functional — they carry no styles.

### Layout (App.jsx)

| Class | Element |
|---|---|
| `pb-app` | Root flex container |
| `pb-preview-panel` | Desktop left panel (220px) |
| `pb-preview-header` | Desktop panel header row |
| `pb-preview-content` | Desktop panel `relative flex-1` scroll+drawer area |
| `pb-preview-canvas` | Wrapper around `<TemplatePreview>` in desktop panel |
| `pb-photo-status` | Photo count, progress bar, clear button |
| `pb-camera-column` | Right flex column (camera + optional nav) |
| `pb-camera-area` | `relative flex-1` mount for `<CameraView>` |
| `pb-drawer` | 25vh Template/Print bottom drawer (absolute) |
| `pb-bottom-nav` | Template / Print nav bar |
| `pb-mobile-preview` | Mobile full-screen preview overlay (fixed) |
| `pb-mobile-preview-header` | Header row inside mobile overlay |
| `pb-mobile-preview-content` | `relative flex-1` scroll+drawer area inside mobile overlay |
| `pb-mobile-preview-body` | Scrollable body inside mobile overlay |

### Components

| Class | Component | File |
|---|---|---|
| `pb-camera-view` | `<CameraView>` root | `components/CameraView.jsx` |
| `pb-template-editor` | `<TemplateEditor>` root | `components/TemplateEditor.jsx` |
| `pb-print-manager` | `<PrintManager>` root | `components/PrintManager.jsx` |
| `pb-photo-status` | `<PhotoStatus>` root | `components/PhotoStatus.jsx` |
| `pb-slider` | `<Slider>` root | `components/ui/Slider.jsx` |
| `pb-color-picker` | `<ColorPicker>` root | `components/ui/ColorPicker.jsx` |
| `pb-tabs` | `<Tabs>` root | `components/ui/Tabs.jsx` |
| `pb-select` | `<Select>` root | `components/ui/Select.jsx` |

## Layout behaviour

- **Desktop (≥ 768px):** left preview panel fixed at 220px; camera fills remaining space; Template/Print open as a 25vh drawer inside the left panel above its bottom nav.
- **Mobile (< 768px):** camera fills full screen; PREVIEW button (beside shoot) opens a full-screen fixed overlay; Template/Print nav is inside the overlay and opens the same 25vh drawer above it.

## Print spec

Output canvas: `1200 × 1800 px` (4 × 6 in @ 300 DPI). Rendered entirely in 2D Canvas API — no DOM elements in the print path.
