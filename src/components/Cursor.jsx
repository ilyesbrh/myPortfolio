import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useStore } from '../store/useStore'

/**
 * Two-element cursor: an instant dot and a lagging ring. Both are moved with
 * gsap.quickTo (a pre-compiled setter) so pointermove costs almost nothing.
 * Disabled entirely on coarse pointers and under prefers-reduced-motion.
 */
export function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const labelRef = useRef(null)
  const cursor = useStore((s) => s.cursor)
  const reducedMotion = useStore((s) => s.reducedMotion)

  useEffect(() => {
    if (reducedMotion) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    document.body.classList.add('has-custom-cursor')

    const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' })
    const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' })
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' })
    const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' })

    const onMove = (e) => {
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }
    const onDown = () => gsap.to(ring, { scale: 0.78, duration: 0.2, ease: 'power2.out' })
    const onUp = () => gsap.to(ring, { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)' })
    const onLeave = () => gsap.to([dot, ring], { opacity: 0, duration: 0.2 })
    const onEnter = () => gsap.to([dot, ring], { opacity: 1, duration: 0.2 })

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerenter', onEnter)

    // Magnetic pull on anything tagged data-magnetic.
    const magnets = Array.from(document.querySelectorAll('[data-magnetic]'))
    const cleanups = magnets.map((el) => {
      const strength = Number(el.dataset.magnetic) || 0.3
      const setX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
      const setY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
      const move = (e) => {
        const r = el.getBoundingClientRect()
        setX((e.clientX - (r.left + r.width / 2)) * strength)
        setY((e.clientY - (r.top + r.height / 2)) * strength)
      }
      const reset = () => {
        setX(0)
        setY(0)
      }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', reset)
      return () => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', reset)
      }
    })

    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerenter', onEnter)
      cleanups.forEach((fn) => fn())
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!labelRef.current) return
    labelRef.current.textContent = cursor === 'view' ? 'View' : cursor === 'drag' ? 'Drag' : ''
  }, [cursor])

  if (reducedMotion) return null

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={dotRef} className="cursor__dot" />
      <div ref={ringRef} className={`cursor__ring cursor__ring--${cursor}`}>
        <span ref={labelRef} className="cursor__label" />
      </div>
    </div>
  )
}
