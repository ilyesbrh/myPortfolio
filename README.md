# Ilies Bourouh — Portfolio

Light, airy glassmorphism portfolio: huge slow-drifting gradient blobs behind
frosted-glass panels, with motion-primitives-style animations throughout.

## Stack

- **Vite + React 19** — no TypeScript, no Tailwind, plain CSS
- **motion** (v13) — all animation; adapted [motion-primitives](https://motion-primitives.com)
  components live in `src/motion/` (TextEffect, InView, Tilt, Magnetic,
  Spotlight, TextShimmer, AnimatedNumber)
- **lenis** — smooth scrolling
- Zero binary assets; the background is pure CSS (blurred gradient blobs +
  SVG-noise grain), project artwork is derived gradients

## Run

```bash
npm install
npm run dev       # dev server
npm run build     # production build to dist/
npm run preview   # serve the build
```

## Structure

- `src/data/content.js` — **single source of truth for all copy.** Name, role,
  projects, stats, socials — edit here, the whole site follows.
  (Projects/socials are currently placeholder content.)
- `src/styles/tokens.css` — design tokens: blob palette, glass variables,
  type scale, motion easings. `base.css` holds the shared glass primitives
  (`.glass`, `.chip`, `.btn`, `.text-grad`, `[data-reveal]`).
- `src/components/Background.jsx` + `styles/background.css` — the animated
  blob backdrop (6 blobs, 38–58s drift loops, pointer parallax).
- `src/motion/` — reusable animation components; every one honors
  `prefers-reduced-motion`.
- `src/components/sections/` — Hero, About, Work, Craft, Contact (+footer).

`DESIGN_SPEC.md` documents the design-system contract the sections are built
against.
