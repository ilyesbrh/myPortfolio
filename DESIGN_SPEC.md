# Glassmorphism redesign — agent contract

Portfolio for Ilies Bourouh. Vite + React 19. Light, airy, premium glassmorphism:
huge slow-drifting vivid blobs behind frosted-glass panels. Fresh, relaxing,
flashy-but-soft colors. NO Three.js / WebGL — that layer has been removed.

## Ground rules (every agent)

- Data comes ONLY from `src/data/content.js` — never hardcode copy.
- Read `src/styles/tokens.css` and `src/styles/base.css` first; use those custom
  properties (`--glass-*`, `--step-*`, `--grad-accent`, `--ease-out`, fonts,
  radii). Do not invent new global tokens.
- Each agent owns EXACTLY its listed files. Never edit files owned by another
  agent, and never edit App.jsx / main.jsx / base.css / tokens.css.
- Shared classes available from base.css: `.glass`, `.glass--strong`,
  `.glass-sheen`, `.section`, `.section__inner`, `.chip`, `.h-display`,
  `.text-grad`, `.btn`, `.btn--primary`, `.btn--ghost`, `[data-reveal]`
  (+ `style={{'--reveal-delay':'0.15s'}}` for stagger).
- Sections: `<section id="<navid>" className="section <name>" data-section="<navid>">`
  with a `.section__inner` wrapper. Nav ids: hero, about, work, craft, contact.
- Every section starts with a `.chip` label and an `.h-display` heading.
- JSX (not TSX), named exports, no Tailwind — plain CSS in your own file using
  BEM-ish names prefixed with your section (`.hero__…`, `.work__…`).
- Accessibility: real heading hierarchy (one h1 in Hero, h2 per section),
  44px min touch targets, honor `prefers-reduced-motion` (base.css already
  neutralizes transitions; gate any JS-driven loops yourself).
- Fonts loaded: Roboto (display + body, 300–700 with italics), Roboto Mono (mono).

## Motion — use the motion-primitives layer

`motion` v13 is installed. A dedicated agent creates motion-primitives-style
components (adapted from motion-primitives.com, no Tailwind) in `src/motion/`.
Import them EXACTLY like this and trust the contract:

```jsx
import { TextEffect } from '../motion/text-effect'       // <TextEffect as='h1' per='word' preset='blur-slide' delay={0.2} className=…>string</TextEffect>
import { InView } from '../motion/in-view'               // <InView delay={0.1}>…children…</InView> — fade+rise once on enter
import { Tilt } from '../motion/tilt'                    // <Tilt rotationFactor={6} className=…>…</Tilt> — pointer 3D tilt, springy
import { Magnetic } from '../motion/magnetic'            // <Magnetic intensity={0.35}>…</Magnetic> — element leans toward cursor
import { Spotlight } from '../motion/spotlight'          // <Spotlight className=… size={220}/> — radial glow following cursor inside relative parent
import { TextShimmer } from '../motion/text-shimmer'     // <TextShimmer as='span' duration={2.5}>string</TextShimmer>
import { AnimatedNumber } from '../motion/animated-number' // <AnimatedNumber value={40} suffix='+'/> — springs from 0 when in view
```

(Sections agents: import paths are relative — from `src/components/sections/`
use `../../motion/…`, from `src/components/` use `../motion/…`.)

Use these for hero text entrances, card hovers (Tilt + Spotlight), stats
(AnimatedNumber), section reveals (InView or `[data-reveal]`). Keep motion SLOW
and premium: entrances 0.6–1s, hovers springy but subtle. Nothing should strobe.

## Aesthetic bar

Glass panels must feel like real frosted glass over the blobs: translucent
white, `backdrop-filter` blur+saturate (use `.glass`), 1px light border, soft
violet-tinted shadow, generous radius (tokens). Gradient accents use
`--grad-accent`. Whitespace is generous (`--space-section`). This should look
like a top-tier Awwwards light site, not Bootstrap.

## Existing helpers

- `scrollTo(el)` from `src/hooks/useSmoothScroll.js` (Lenis) — Nav uses this.
- `useReveal` already runs globally in App; just add `data-reveal` attributes.
- Background blobs already exist (`src/components/Background.jsx`) — do not
  add competing full-page backgrounds.
