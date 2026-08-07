// ── Project art palette helpers ─────────────────────────────────────────────
// One recipe for every surface a project colors: work cards, detail-page
// weather field, screenshot skeletons. art.hueA / art.hueB (0–1) → pastels.

const hsl = (hue, sat, light) => `hsl(${Math.round(hue * 360)}, ${sat}%, ${light}%)`

/** CSS custom properties driving a project's gradient art field. */
export const artVars = (p, { sat = 62, light = 75 } = {}) => ({
  '--art-a': hsl(p.art.hueA, sat, light),
  '--art-b': hsl(p.art.hueB, sat, light),
  '--art-drift': `${Math.round(16 / p.art.speed)}s`,
})

/** Washed-toward-white variant — page-scale surfaces read as tint, not paint. */
export const MUTED_ART = { sat: 42, light: 81 }
