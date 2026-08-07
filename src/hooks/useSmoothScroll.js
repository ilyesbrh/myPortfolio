import { useEffect } from 'react'
import Lenis from 'lenis'

let lenisInstance = null

/** Smooth-scrolls to a target, falling back to native scroll before Lenis mounts. */
export const scrollTo = (target, opts) => {
  if (!target) return
  if (lenisInstance) lenisInstance.scrollTo(target, { duration: 1.3, ...opts })
  else target.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
}

/** Jumps to a target with no animation — route changes, scroll restore.
 *  Accepts a pixel offset or an element. Resizes Lenis first: right after a
 *  route swap its cached page height is the OLD page's, and scrollTo clamps
 *  to that stale limit. */
export const scrollToImmediate = (target) => {
  lenisInstance?.resize()
  if (lenisInstance) lenisInstance.scrollTo(target, { immediate: true })
  else if (typeof target === 'number') window.scrollTo(0, target)
  else target?.scrollIntoView?.({ block: 'start' })
}

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false, // native momentum on touch — never hijack it
    })
    lenisInstance = lenis

    let raf = requestAnimationFrame(function tick(time) {
      lenis.raf(time)
      raf = requestAnimationFrame(tick)
    })

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
}
