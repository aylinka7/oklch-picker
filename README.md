# OKLCH Color Picker

A take-home assignment: an interactive color picker for the OKLCH color space, built with React and Vite.

**Live demo:** open `index.html` after running `npm run build`, or run `npm run dev` locally.

---

## Getting started

```bash
npm install
npm run dev       # development server at localhost:5173
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

---

## What it does

- **Four sliders** — Lightness (L), Chroma (C), Hue (H), Alpha (A) — with live color preview
- **Numeric inputs** next to each slider for precise value entry; supports arrow keys (↑↓) for stepping
- **Four color format outputs** — `oklch()`, `hex`, `rgb/rgba`, `hsl` — all editable and copyable. Paste any CSS color string into any field and the sliders update automatically
- **Dual preview** — "P3 / Wide gamut" tab shows the color via CSS `oklch()` (correct on P3+ displays); "sRGB fallback" tab shows the clamped sRGB approximation
- **Out-of-gamut handling** — detects when a color exceeds the sRGB gamut using culori's `displayable()`. A notice appears at the bottom of the preview (without covering the color), with a button to switch to the sRGB fallback tab. The fallback tab shows a "Clamped · hue may shift" badge
- **Shareable URL** — color state is serialized to the URL hash as `#L,C,H,A` (same format as oklch.com). The URL updates on every change via `history.replaceState`; browser back/forward restores the color. A "Copy link" button is included
- **Help modal** — explains what OKLCH is, what gamut means, why the warning appears, and how to use the tool — aimed at users who are new to the color space
- **Fully responsive** — on mobile, the preview section is `position: sticky` so the color is always visible while scrolling through the sliders. Panels stack vertically, the help button collapses to icon-only

---

## Tech decisions

### Library: culori v4

I used [culori](https://github.com/Evercoder/culori) for all color math instead of implementing the conversion pipeline manually.

**Why culori specifically:**
- It's the same library powering [oklch.com](https://oklch.com) — the reference implementation in the task description
- Handles the full conversion chain correctly: `OKLCH → OKLab → linear sRGB → sRGB` (with proper D65 adaptation and gamma correction)
- `displayable()` gives accurate gamut detection — checking whether all RGB components land in [0, 1]
- `parse()` accepts any valid CSS color string (`oklch()`, `rgb()`, `hsl()`, hex, etc.) which powers the "paste any format" feature
- Tree-shakeable — only the functions actually used are included in the bundle (~9 KB gzipped total)

The alternative would have been writing the 3×3 matrix multiplications and gamma correction manually. That's ~50 lines that are easy to get subtly wrong (especially the OKLab non-linearity), offer no performance benefit here, and would need the same test coverage culori already has.

### State management

All state lives in a single `{ l, c, h, a }` object in `App.jsx` — no external state library needed at this scale. Data flows down via props, changes flow up via callbacks (`onChange`, `onParsed`). This is the standard React "single source of truth" pattern.

### Performance: `useMemo` for slider gradients

Each slider track shows a gradient that reflects the current color context (e.g. the Hue track shows colors at the current L and C). Building that gradient requires 9 color conversions per slider × 4 sliders = 36 culori calls per interaction.

Without memoization these run on every render. With `useMemo` they only recalculate when the relevant state values actually change:

```js
const gradient = useMemo(
  () => buildSliderGradient(channel, state),
  [channel, state.l, state.c, state.h, state.a]
)
```

### HSL conversion via culori

The `hsl` format output uses culori's `hsl()` function directly instead of manual RGB → HSL math. Manual implementations can have floating-point edge cases (e.g. achromatic colors where hue is undefined). culori handles these correctly.

---

## Project structure

```
src/
├── colorUtils.js          Pure functions: conversion, formatting, gradient building, URL serialization
│                          No React imports — can be reused or tested independently
│
├── App.jsx                Top-level component. Owns all state, URL sync, derives display values
├── App.module.css         Layout, header, preview tabs, responsive breakpoints
│
├── OklchSlider.jsx        Single slider row: gradient track + range input + numeric input
├── OklchSlider.module.css
│
├── ColorInput.jsx         Editable text field with copy button; handles focus/blur to avoid
│                          overwriting user input while typing
├── ColorInput.module.css
│
├── HelpModal.jsx          Modal dialog explaining OKLCH, gamut, and usage instructions
├── HelpModal.module.css
│
├── main.jsx               React entry point
└── index.css              Global CSS custom properties and body styles
```

### Key pattern: `ColorInput` focus handling

The text inputs need to stay in sync with external state (when sliders change) but not overwrite what the user is currently typing. This is solved with a `useRef` focus flag:

```js
const focused = useRef(false)

useEffect(() => {
  if (!focused.current) setLocal(value)  // only sync when not editing
}, [value])
```

`useRef` (not `useState`) is used here because changing the flag shouldn't trigger a re-render.

---

## Known limitations / what would be next

- **No undo history** — moving a slider can't be undone (except via browser back, which only works because we use `replaceState` rather than `pushState`)
- **Chroma capped at 0.4** — covers ~99% of real colors but values above 0.4 (which exist in theory) are silently clamped
- **No gamut mapping** — when a color is out of gamut, we show the clamped fallback but don't offer "find the nearest in-gamut color" functionality
- **No color history / palette** — useful for comparing options but out of scope for the assignment

---

## Tools used

- **React 18** + **Vite 5** — standard modern React setup, fast HMR in development
- **culori 4** — color space math and conversion
- **CSS Modules** — scoped styles per component, no class name conflicts
- **AI coding assistant (Claude)** — used throughout for implementation. All code was reviewed, understood, and iterated on. The architecture decisions, library choice rationale, and feature design were made collaboratively and are ones I can explain and defend