import { useEffect } from 'react'
import { useStore } from '../store/useStore'

/** Coarse device capability probe. Runs once, before the Canvas mounts. */
function detectTier() {
  if (typeof window === 'undefined') return 'mid'

  const cores = navigator.hardwareConcurrency ?? 4
  const memory = navigator.deviceMemory ?? 4
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const smallViewport = Math.min(window.innerWidth, window.innerHeight) < 700
  const saveData = navigator.connection?.saveData === true

  // Is WebGL2 even available? Without it the GPGPU pass falls back to low.
  let webgl2 = false
  try {
    const c = document.createElement('canvas')
    webgl2 = !!c.getContext('webgl2')
  } catch {
    webgl2 = false
  }

  if (saveData || !webgl2 || cores <= 2 || memory <= 2) return 'low'
  if (coarse || smallViewport || cores <= 4 || memory <= 4) return 'mid'
  return 'high'
}

/**
 * Quality tiers drive particle count, DPR, and which post effects run.
 *   low  — 65k particles, no bloom chain, DPR 1
 *   mid  — 160k particles, bloom + vignette, DPR ≤1.5
 *   high — 360k particles, full effect stack, DPR ≤2
 */
export const QUALITY = {
  low: { particles: 65536, dpr: [1, 1], bloom: false, chroma: false, grain: true, aurora: 0.6 },
  mid: { particles: 160000, dpr: [1, 1.5], bloom: true, chroma: false, grain: true, aurora: 0.85 },
  high: { particles: 360000, dpr: [1, 2], bloom: true, chroma: true, grain: true, aurora: 1 },
}

export function useQuality() {
  const quality = useStore((s) => s.quality)
  const setQuality = useStore((s) => s.setQuality)
  const setReducedMotion = useStore((s) => s.setReducedMotion)

  useEffect(() => {
    setQuality(detectTier())

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [setQuality, setReducedMotion])

  // null until the probe lands, so the scene is built once at the right tier
  // instead of being built high and immediately rebuilt lower.
  return quality ? QUALITY[quality] : null
}
