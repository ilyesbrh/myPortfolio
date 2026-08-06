import { useEffect, useRef } from 'react'

// Fixed full-viewport backdrop: two drifting gradient fields on slow CSS
// keyframes, plus a pointer-parallax lean driven by a rAF loop that writes a
// CSS variable (no React re-render).
//
// The loop is *self-halting*. The previous version ran forever at 60fps: the
// lerp converges asymptotically, so it never actually stopped writing --px /
// --py, and each write invalidated an inherited custom property on the whole
// subtree. Now it parks itself once the lean has settled and only restarts on
// pointer input.
export function Background() {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // No parallax without a real pointer — touch would fire this on every drag.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const EPSILON = 0.001 // ~0.002vmax of travel left; below perceptual threshold
    let raf = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0

    const tick = () => {
      const dx = tx - cx
      const dy = ty - cy

      if (Math.abs(dx) < EPSILON && Math.abs(dy) < EPSILON) {
        // Snap to target and park. onMove restarts us.
        cx = tx
        cy = ty
        node.style.setProperty('--px', cx.toFixed(3))
        node.style.setProperty('--py', cy.toFixed(3))
        raf = 0
        return
      }

      cx += dx * 0.06
      cy += dy * 0.06
      node.style.setProperty('--px', cx.toFixed(3))
      node.style.setProperty('--py', cy.toFixed(3))
      raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      start()
    }

    // A backgrounded tab throttles rAF anyway, but parking on hide means we
    // resume from the settled position instead of a stale mid-lerp one.
    const onVisibility = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="bg" ref={ref} aria-hidden="true">
      <div className="bg__field bg__field--warm" />
      <div className="bg__field bg__field--cool" />
      <div className="bg__noise" />
    </div>
  )
}
