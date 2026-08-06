// ── Shared helpers for the showcase — kept out of the components so
// ProjectShowcase and ScreenshotPanel don't duplicate the same recipes. ──

// Same recipe as Work.jsx: art.hueA / art.hueB (0–1) → muted airy pastels.
const hsl = (hue, sat = 62, light = 75) => `hsl(${Math.round(hue * 360)}, ${sat}%, ${light}%)`

/** CSS custom properties that drive a project's gradient art field, reused
 *  for the showcase header strip and the procedural screenshot viewport so
 *  every surface for a project shares one palette. */
export const artVars = (p) => ({
  '--art-a': hsl(p.art.hueA),
  '--art-b': hsl(p.art.hueB),
  '--art-drift': `${Math.round(16 / p.art.speed)}s`,
})

/** "Aurora Commerce" → "aurora-commerce", for the mono filename in the
 *  title bar (`case/${slug}.md`) and the fake browser URL. */
export const slugify = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
