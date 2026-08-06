import { useEffect } from 'react'
import Lenis from 'lenis'

let lenisInstance = null

/** Smooth-scrolls to a target, falling back to native scroll before Lenis mounts. */
export const scrollTo = (target, opts) => {
  if (!target) return
  if (lenisInstance) lenisInstance.scrollTo(target, { duration: 1.3, ...opts })
  else target.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
}

/* ── Scroll lock (used by ProjectShowcase's "glass OS window") ──────────────
   Depth-counted so two independent lockers (e.g. the nav sheet and the
   showcase both mounting) can't clobber each other's restored `overflow`
   value on the way out. */
let lockDepth = 0
let overflowBeforeLock = ''

/** Pauses Lenis and hard-locks page scroll. Guards for null — Lenis never
 *  mounts under prefers-reduced-motion, so lenisInstance can be null here. */
export const stopScroll = () => {
  lenisInstance?.stop()
  if (lockDepth === 0) overflowBeforeLock = document.documentElement.style.overflow
  lockDepth += 1
  document.documentElement.style.overflow = 'hidden'
}

/** Reverses stopScroll(). */
export const startScroll = () => {
  lenisInstance?.start()
  lockDepth = Math.max(0, lockDepth - 1)
  if (lockDepth === 0) document.documentElement.style.overflow = overflowBeforeLock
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
