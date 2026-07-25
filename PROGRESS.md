# Progress / handoff — 2026-07-25

Portfolio for Ilies Bourouh. Vite + React 19 + React Three Fiber, dark cinematic,
max-3D tier (custom GLSL, GPGPU particles). Paused mid-verification.

## State: builds clean, not yet visually verified

`npm install` done, `npx vite build` passes (see sizes below). The one blocking
runtime crash found so far has been **fixed but not re-tested in a browser**.

```
dist/index.html                  2.17 kB │ gzip:   0.96 kB
dist/assets/index.css           27.16 kB │ gzip:   6.55 kB
dist/assets/Experience.js       23.58 kB │ gzip:   9.30 kB
dist/assets/index.js           115.37 kB │ gzip:  41.88 kB
dist/assets/post.js            163.13 kB │ gzip:  76.15 kB
dist/assets/r3f.js             352.58 kB │ gzip: 111.51 kB
dist/assets/three.js           703.97 kB │ gzip: 181.34 kB
```

## ▶ Next step (start here)

Re-run the headless browser check. Everything is already installed.

```bash
# terminal 1
cd C:/Users/brhil/Documents/GitHub/myPortfolio
npx vite build && npx vite preview --port 4173 --host 127.0.0.1

# terminal 2
cd "C:/Users/brhil/AppData/Local/Temp/claude/C--Users-brhil-Documents-GitHub-myPortfolio/6b9ab8f4-5987-4c27-b71f-d00b7c2e6aea/scratchpad"
URL=http://127.0.0.1:4173/ node check.mjs
```

`check.mjs` (puppeteer, already installed in that scratchpad) loads the page at
1440×900 and 390×844, clicks Enter, screenshots at 5 scroll positions, and
reports console errors, GL context info, FPS, horizontal overflow, and whether
the canvas is drawing more than one colour. Screenshots land in `scratchpad/shots/`.

**Pass criteria for the next run** (last run failed all of these):
- `logs` is empty — no `pageerror`
- `loaderPct: "100"`, `enterDisabled: false`, `clicked: true`
- `pixels.uniqueColors` well above 1 (canvas actually rendering)
- `scrollW === viewportW` on mobile (this already passed)

Note the last run showed `fps: 4` on mobile — that is swiftshader software
rendering in headless, not a real signal. Ignore it; judge perf on real hardware.

## What was found and fixed

Two review agents audited the DOM/CSS/a11y layer and the WebGL layer. All of the
following are **already applied**:

**The blocker.** `@react-three/postprocessing` memoises effect constructor args
on `JSON.stringify(props)`. Under React 19 `ref` arrives as an ordinary prop, so
`<ChromaticAberration ref={…}>` stringified an R3F instance and threw
`Converting circular structure to JSON` on every render. That killed the whole
canvas subtree, so `setReady(true)` never ran, the loader stuck at 092%, and the
Enter button stayed disabled — a black screen with no way out.
Fix: `src/gl/Effects.jsx` now constructs `ChromaticAberrationEffect` by hand and
mounts it as `<primitive>`, mutating `.offset` in `useFrame`.

**Never trap the visitor** (three layers of defence, all new):
- `src/components/GLBoundary.jsx` — error boundary; on catch it releases the
  loader and swaps in a CSS gradient backdrop.
- `Loader.jsx` — 8s failsafe calls `setReady(true)` regardless.
- `ParticleField.jsx` already falls back to a static CPU cloud if the GPGPU
  render targets are unavailable.

**Other fixes applied**
- `Loader.jsx` — progress accumulator moved to a ref (it used to snap 92%→4%
  when `ready` flipped); `role="status"` narrowed to the status line only;
  keyboard gate uses the same `done` threshold as the button; autofocus on ready.
- `usePointer.js` — `pointerout` bubbles, so it was zeroing the pointer on every
  descendant boundary crossing; now checks `relatedTarget`.
- `useSmoothScroll.js` — Lenis treats `duration`+`easing` and `lerp` as mutually
  exclusive, so `lerp` was dead; removed. `scrollTo` now falls back to
  `scrollIntoView` before Lenis mounts (nav links did nothing pre-entry).
  Also dropped the ScrollTrigger import — it was registered but never used
  (~43 kB off the main chunk).
- `Nav.jsx` — `hidden` did nothing on the mobile sheet (author `display:flex`
  beats the UA `[hidden]` rule), so closed-menu links stayed tabbable; now
  `inert` + `visibility`. `nav.indexOf` in a map → index arg. `aria-current`.
- `Reveal.jsx` `SplitLine` — `aria-label` on a generic span is ignored, so the
  h1 and the contact h2 had **empty accessible names**; now an `.sr-only` text
  node plus `aria-hidden` glyphs.
- `About.jsx` — section had no heading at all; the lead is now an `h2`
  (`.about__lead p` → `.about__lead h2` in CSS).
- `App.jsx` / `Nav.jsx` — `main` and `header` are `inert` until entry;
  `html:not(.is-entered)` locks scroll so Lenis can't init at a stale offset.
- `tokens.css` — `--ink-mute` #6f6c86 → #7a7793 (was 4.02:1 on the background,
  now 4.71:1).
- `app.css` — safe-area padding on `.sheet`; 44px targets on `.btn--sm`,
  `.nav__brand`, `.sheet__mail`, `.contact__mail`; `100vh` fallbacks before
  `100svh`; `.canvas-fallback`.
- `ParticleField.jsx` — `gl.capabilities.isWebGL2` is a hardcoded `true` in
  three ≥ r163, so the half-float fallback was dead code; now probes
  `EXT_color_buffer_float`. `uPixelRatio` was frozen at mount while DPR is
  adaptive (points fattened exactly when shedding load); now synced per frame.
  Compute materials are now disposed (`gpu.dispose()` doesn't free them).
- `Experience.jsx` — DPR state now re-syncs when the tier probe lands; removed
  the dead `ACESFilmicToneMapping` lines (EffectComposer forces `NoToneMapping`;
  the filmic curve lives in the particle fragment shader).
- `useQuality.js` / `useStore.js` — quality starts `null` and `App` holds the
  canvas back until the probe lands, so the scene is built once at the right
  tier instead of built high then rebuilt lower.

## Known-remaining / not yet addressed

- **Not visually confirmed.** Nobody has seen this render. The shapes, colours,
  camera choreography, and morph timing are all unverified guesses.
- `Cursor.jsx` has `drag`/`text` cursor modes that nothing ever sets, and CSS
  only styles `--view`. Dead branches.
- Magnetic buttons are wired once in `Cursor.jsx`'s mount effect via
  `querySelectorAll('[data-magnetic]')` — elements that mount later (the mobile
  sheet links) never get bound.
- No `ToneMapping` post effect. Fine as-is, but worth an A/B once visible.
- `three.js` chunk is 704 kB raw / 181 kB gzip. Acceptable for this kind of site;
  could be trimmed with a custom three build if it matters.
- Placeholder content throughout `src/data/content.js` — the four projects, the
  stats, and the social URLs are invented. **All copy needs replacing.**

## Architecture (see README.md for the full version)

One persistent `<Canvas>` fixed behind the document; sections never mount or
unmount 3D content. Scroll only moves a float.

- `src/store/useStore.js` — `frame` is a plain mutable object for anything read
  every frame (scroll, pointer, morph); zustand holds only discrete state.
  This split is the reason scrolling doesn't re-render React.
- `src/gl/ParticleField.jsx` — `GPUComputationRenderer`, position + velocity
  float render targets ping-ponging. Scroll → `frame.morph` → blend between two
  of five shape targets.
- `src/gl/shapes.js` — sphere, torus knot, galaxy, lattice, and the name
  rasterised from an offscreen canvas. `SHAPE_COUNT = 5`, one per section.
- `src/gl/glsl/` — shaders as tagged template strings (no glsl plugin).
- `src/hooks/useQuality.js` — tiers: low 65k particles/DPR 1, mid 160k/≤1.5,
  high 360k/≤2. drei's `PerformanceMonitor` walks DPR down on top of that.
- **Zero binary assets.** Background is a domain-warped fbm shader, stars are a
  hash, project artwork is layered CSS gradients + SVG turbulence.

## Housekeeping

Background servers were left running this session — kill any stray
`vite preview` on :4173 and `vite` on :5199 before restarting.
