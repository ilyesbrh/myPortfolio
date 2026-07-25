import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { frame, useStore } from '../store/useStore'

let lenisInstance = null

/** Smooth-scrolls to a target, falling back to native scroll before Lenis mounts. */
export const scrollTo = (target, opts) => {
  if (!target) return
  if (lenisInstance) lenisInstance.scrollTo(target, { duration: 1.4, ...opts })
  else target.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
}

/**
 * Lenis drives the page; GSAP's ticker drives Lenis so every animation clock in
 * the app — DOM and WebGL — advances from the same tick.
 *
 * Note Lenis treats `duration`+`easing` and `lerp` as mutually exclusive and
 * prefers the former, so only one is configured here.
 */
export function useSmoothScroll(enabled) {
  const reducedMotion = useStore((s) => s.reducedMotion)
  const setProgress = useStore((s) => s.setProgress)

  useEffect(() => {
    if (!enabled) return

    const lenis = new Lenis({
      duration: reducedMotion ? 0.001 : 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reducedMotion,
      syncTouch: false, // native momentum on touch — never hijack it
      touchMultiplier: 1.6,
    })
    lenisInstance = lenis

    lenis.on('scroll', ({ progress, velocity }) => {
      frame.scroll = progress || 0
      frame.scrollVelocity = velocity || 0
      setProgress(progress || 0)
    })

    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisInstance = null
    }
  }, [enabled, reducedMotion, setProgress])
}
