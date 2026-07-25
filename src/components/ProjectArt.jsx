import { useRef } from 'react'

/**
 * Procedural artwork — no image files, nothing to download, infinitely crisp.
 * Each project's `art` params drive layered conic/radial gradients plus a
 * static SVG turbulence overlay for tooth. A pointer-driven tilt gives parallax.
 */
export function ProjectArt({ art, index, label }) {
  const ref = useRef(null)

  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--tilt-x', `${(-y * 9).toFixed(2)}deg`)
    el.style.setProperty('--tilt-y', `${(x * 12).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`)
  }

  const onLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    el.style.setProperty('--mx', '50%')
    el.style.setProperty('--my', '50%')
  }

  return (
    <div
      ref={ref}
      className="art"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        '--hue-a': art.hueA * 360,
        '--hue-b': art.hueB * 360,
        '--warp': art.warp,
        '--speed': `${20 / art.speed}s`,
        '--grain': art.grain,
      }}
    >
      <div className="art__field" />
      <div className="art__bloom" />
      <div className="art__rings" />
      <div className="art__grain" />
      <div className="art__sheen" />
      <span className="art__index" aria-hidden="true">
        {index}
      </span>
      <span className="sr-only">{label}</span>
    </div>
  )
}

/** Defined once, referenced by every art panel's grain layer. */
export function ArtDefs() {
  return (
    <svg className="art-defs" aria-hidden="true" focusable="false">
      <filter id="art-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </svg>
  )
}
