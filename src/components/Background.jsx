import { useEffect, useRef } from 'react'

// Fixed full-viewport layer of huge, heavily-blurred gradient blobs drifting
// on slow CSS keyframes. A light rAF loop adds pointer parallax on top via a
// CSS variable, so the blobs lean toward the cursor without re-rendering React.
export function Background() {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const tick = () => {
      cx += (tx - cx) * 0.03
      cy += (ty - cy) * 0.03
      node.style.setProperty('--px', cx.toFixed(4))
      node.style.setProperty('--py', cy.toFixed(4))
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="bg" ref={ref} aria-hidden="true">
      <div className="bg__blob bg__blob--mint" />
      <div className="bg__blob bg__blob--sky" />
      <div className="bg__blob bg__blob--lavender" />
      <div className="bg__blob bg__blob--peach" />
      <div className="bg__blob bg__blob--rose" />
      <div className="bg__blob bg__blob--lemon" />
      <div className="bg__noise" />
    </div>
  )
}
