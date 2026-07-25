import { useEffect, useRef, useState } from 'react'
import { identity } from '../data/content'
import { useStore } from '../store/useStore'

const FAILSAFE_MS = 8000

/**
 * A real preloader, not a fake one: the bar tracks a simulated compile budget
 * but will not reach 100% until the WebGL scene reports ready. The user taps
 * Enter to dismiss, which also satisfies autoplay/interaction policies.
 *
 * A failsafe releases the gate after 8s regardless — if WebGL is unavailable or
 * a shader fails to compile, the visitor still gets the site.
 */
export function Loader() {
  const ready = useStore((s) => s.ready)
  const entered = useStore((s) => s.entered)
  const setReady = useStore((s) => s.setReady)
  const setEntered = useStore((s) => s.setEntered)

  const [pct, setPct] = useState(0)
  const [closing, setClosing] = useState(false)
  const value = useRef(0)
  const readyRef = useRef(ready)
  const buttonRef = useRef(null)

  readyRef.current = ready

  useEffect(() => {
    if (ready) return
    const t = window.setTimeout(() => setReady(true), FAILSAFE_MS)
    return () => window.clearTimeout(t)
  }, [ready, setReady])

  // One rAF loop for the whole life of the loader — reading `ready` through a
  // ref so the effect never restarts and the counter never walks backwards.
  useEffect(() => {
    let raf
    const tick = () => {
      const ceiling = readyRef.current ? 100 : 92
      value.current += Math.max(0.35, (ceiling - value.current) * 0.045)
      value.current = Math.min(ceiling, value.current)
      setPct(value.current)
      if (value.current < 100) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const done = pct >= 99.5

  useEffect(() => {
    if (done) buttonRef.current?.focus()
  }, [done])

  useEffect(() => {
    if (entered || !done) return
    const onKey = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      if (document.activeElement === buttonRef.current) return // the button handles it
      enter()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, entered])

  const enter = () => {
    if (closing) return
    setClosing(true)
    window.setTimeout(() => setEntered(true), 900)
  }

  if (entered) return null

  return (
    <div className={`loader ${closing ? 'is-closing' : ''}`}>
      <div className="loader__inner">
        <div className="loader__meta">
          <span>{identity.name}</span>
          <span>{identity.role}</span>
        </div>

        <div className="loader__count" aria-hidden="true">
          <span className="loader__num">{String(Math.floor(pct)).padStart(3, '0')}</span>
          <span className="loader__pct">%</span>
        </div>

        <div className="loader__bar" aria-hidden="true">
          <div className="loader__fill" style={{ transform: `scaleX(${pct / 100})` }} />
        </div>

        <div className="loader__status" role="status" aria-live="polite">
          {done ? 'Scene compiled — press Enter' : 'Compiling shaders · seeding the particle field'}
        </div>

        <button
          ref={buttonRef}
          className={`loader__enter ${done ? 'is-ready' : ''}`}
          onClick={enter}
          disabled={!done}
          data-magnetic="0.35"
        >
          <span>Enter</span>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
