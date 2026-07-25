# Ilies Bourouh — Portfolio

A single-page portfolio built around one persistent WebGL canvas: a GPGPU
particle solver whose 360,000 points morph between five shapes as you scroll,
lit by a domain-warped aurora shader and finished with a bloom/aberration/grain
post stack.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run preview
```

## How it works

**One canvas, five shapes.** `src/gl/ParticleField.jsx` runs a
`GPUComputationRenderer` with two floating-point render targets — position and
velocity — that ping-pong every frame. The CPU never touches a particle. Scroll
progress becomes a float in `frame.morph`, which selects two shape targets and a
blend factor; the velocity pass springs each particle toward the blend while
curl noise keeps it alive and the pointer pushes it away.

Shapes live in `src/gl/shapes.js`: a Fibonacci sphere, a (2,3) torus knot, a
four-arm log-spiral galaxy, a rippled lattice, and the name rasterised from an
offscreen canvas and sampled. Add a shape there and bump `SHAPE_COUNT`.

**Nothing to download.** There are no textures, models, or images anywhere in
this project. The background is a domain-warped fbm shader, the star field is a
hash function, and the project artwork in `src/components/ProjectArt.jsx` is
layered CSS gradients plus an SVG turbulence filter. Total transfer is JS + one
webfont request.

**Scroll.** Lenis drives the page and is itself driven by GSAP's ticker, so
smooth scroll, ScrollTrigger, and the R3F render loop all share one clock.
Native touch momentum is passed straight through — no scroll hijacking.

## Performance

`src/hooks/useQuality.js` probes cores, device memory, pointer type, and WebGL2
support once at boot and picks a tier:

| tier | particles | DPR | post stack |
| ---- | --------- | --- | ---------- |
| low  | 65,536    | 1   | vignette only |
| mid  | 160,000   | ≤1.5 | bloom, grain, vignette |
| high | 360,000   | ≤2  | bloom, chromatic aberration, grain, vignette, SMAA |

On top of that, drei's `PerformanceMonitor` walks DPR down before anything else
degrades — resolution is the cheapest knob. If float render targets are
unavailable the field falls back to a static CPU-placed cloud rather than
failing.

`prefers-reduced-motion` disables the custom cursor, the marquee, curl drift,
chromatic aberration, and all reveal transitions.

## Editing content

Everything you'd want to change — name, bio, projects, stack, socials — is in
`src/data/content.js`. The project `art` values (`hueA`, `hueB`, `warp`, `speed`,
`grain`) drive each card's procedural artwork; change a hue and the card
recolours.

## Structure

```
src/
  gl/              WebGL layer — canvas, particles, aurora, camera rig, post
    glsl/          shader source as tagged template strings
  components/      DOM layer — nav, loader, cursor, sections
  hooks/           quality tier, smooth scroll, pointer
  store/           zustand (discrete state) + `frame` (per-frame mutable)
  styles/          tokens → base → app
  data/content.js  all copy
```

The `frame` object in `src/store/useStore.js` is the bridge: anything read every
frame lives there as plain mutable state so it never triggers a React render.
Anything discrete (loaded, active section, cursor mode) goes through zustand.

## Deploy

Static output, no server needed.

```bash
npm run build     # dist/
```

`vite.config.js` sets `base: './'`, so `dist/` drops onto Vercel, Netlify,
Cloudflare Pages, or GitHub Pages as-is.
