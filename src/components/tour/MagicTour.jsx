// ── Magic tour — the invitation, the mood choice, and the flight ────────────
// Always mounted (the tour crosses routes). The hero's sparkle button dispatches
// 'magic-tour:open'; choosing a mood creates the AudioContext inside that
// same click (user activation!), requests fullscreen, and hands control to
// the engine. During the tour: the canvas (spirit + particles + finale
// fireworks) and a click-to-exit stage. The route spans the home page AND
// the project detail pages — the engine navigates between them.

import { useEffect, useRef, useState } from 'react'
import { startTour, unwrapWords } from './engine'
import { MOODS, DARK_MOODS, SCORES } from './scores'
import { tourLock, tourUnlock } from '../../hooks/useSmoothScroll'
import '../../styles/tour.css'

// The fixed route — same stops in the same order for every mood. `page`
// navigates to a project detail page for that stop; `read` are the text
// elements marked phrase-by-phrase, in reading order.
const ROUTE = [
  { sel: ['.hero__title'], read: ['.hero__title', '.hero__tagline'] },
  { sel: ['#about .about__lead', '#about'], read: ['.about__lead'] },
  { page: 'ryze', sel: ['.pp-hero__panel'], read: ['.pp-hero__title', '.pp-hero__meta', '.pp-hero__blurb'], orbit: ['.pp-gallery__harbor .pp-slab__pane'] },
  { page: 'b2b', sel: ['.pp-hero__panel'], read: ['.pp-hero__title', '.pp-hero__meta', '.pp-hero__blurb'], orbit: ['.pp-gallery__harbor .pp-slab__pane'] },
  { page: 'camio', sel: ['.pp-hero__panel'], read: ['.pp-hero__title', '.pp-hero__meta', '.pp-hero__blurb'], orbit: ['.pp-gallery__harbor .pp-slab__pane'] },
  { sel: ['#experience .xp__list', '#experience'], read: ['#experience .xp__company'] },
  { sel: ['#craft .craft__title', '#craft'], read: ['.craft__title', '.craft__col-title'] },
  { sel: ['#contact .contact__title', '#contact'], read: ['.contact__title', '.contact__status'] },
]

const SCROLL_KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'])

// Salamander Grand piano samples (public/tour/piano), decoded once per
// session and cached. Missing files just mean the synth fallback plays.
const SAMPLE_FILES = { A1: 33, C2: 36, Ds2: 39, Fs2: 42, A2: 45, C3: 48, Ds3: 51, Fs3: 54, A3: 57, C4: 60, Ds4: 63, Fs4: 66, A4: 69, C5: 72, Ds5: 75, Fs5: 78, A5: 81, C6: 84, Ds6: 87, Fs6: 90, A6: 93, C7: 96 }
let samplesPromise = null
const loadSamples = (ctx) => {
  if (!samplesPromise) {
    samplesPromise = Promise.all(
      Object.entries(SAMPLE_FILES).map(async ([name, midi]) => {
        try {
          const res = await fetch(`./tour/piano/${name}.mp3`)
          if (!res.ok) return null
          const buf = await ctx.decodeAudioData(await res.arrayBuffer())
          return [midi, buf]
        } catch {
          return null
        }
      })
    ).then((pairs) => new Map(pairs.filter(Boolean)))
  }
  return samplesPromise
}

export function MagicTour() {
  const [phase, setPhase] = useState('idle') // idle | choose | running
  const [family, setFamily] = useState('classic') // classic (piano) | dark (electro)
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const engineRef = useRef(null)
  const startingRef = useRef(false)
  const openerRef = useRef(null)
  const dialogRef = useRef(null)

  const setTheme = (theme) => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('theme', theme)
    } catch {}
  }

  useEffect(() => {
    const open = (e) => {
      if (engineRef.current || startingRef.current) return
      openerRef.current = e.detail?.opener ?? null
      setFamily(document.documentElement.classList.contains('dark') ? 'dark' : 'classic')
      setPhase('choose')
    }
    window.addEventListener('magic-tour:open', open)
    return () => window.removeEventListener('magic-tour:open', open)
  }, [])

  // Mood dialog: initial focus, Escape, and a small Tab trap (aria-modal
  // promises one — without it Tab wanders into the dimmed page).
  useEffect(() => {
    if (phase !== 'choose') return
    const dialog = dialogRef.current
    dialog?.querySelector('button')?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab' || !dialog) return
      const focusables = [...dialog.querySelectorAll('button')]
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [phase])

  const close = () => {
    setPhase('idle')
    openerRef.current?.focus?.()
  }

  const stopTour = () => engineRef.current?.stop()

  const begin = (moodKey) => {
    if (engineRef.current || startingRef.current) return
    const route = ROUTE.map((r) => ({ page: r.page ?? null, sel: r.sel, read: r.read, orbit: r.orbit ?? [] }))

    // Inside the user's click: create + resume audio, request fullscreen.
    startingRef.current = true
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ctx.resume().catch(() => {})
    document.documentElement.requestFullscreen?.().catch(() => {})
    tourLock()
    setPhase('running')

    const ready = SCORES[moodKey].style === 'electro' ? Promise.resolve(null) : loadSamples(ctx)
    ready.then((samples) => {
      const canvas = canvasRef.current
      if (engineRef.current) return
      if (!canvas) {
        startingRef.current = false
        ctx.close().catch(() => {})
        tourUnlock()
        setPhase('idle')
        return
      }
      stageRef.current?.focus({ preventScroll: true })
      engineRef.current = startTour({
        ctx,
        canvas,
        moodKey,
        score: SCORES[moodKey],
        route,
        samples: samples && samples.size ? samples : null,
        navigate: (page) => {
          window.location.hash = page ? `#/project/${page}` : ''
        },
        onDone: () => {
          engineRef.current = null
          startingRef.current = false
          setPhase('idle')
          tourUnlock()
          if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
          openerRef.current?.focus?.()
        },
      })
      startingRef.current = false
    })
  }

  // While running: Esc / leaving fullscreen / any click ends the tour; all
  // user scroll input (wheel, touch, keys) is parked.
  useEffect(() => {
    if (phase !== 'running') return
    const onKey = (e) => {
      if (e.key === 'Escape') stopTour()
      else if (SCROLL_KEYS.has(e.key)) e.preventDefault()
    }
    const onFs = () => {
      if (!document.fullscreenElement) stopTour()
    }
    const block = (e) => e.preventDefault()
    document.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    window.addEventListener('wheel', block, { passive: false })
    window.addEventListener('touchmove', block, { passive: false })
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
      window.removeEventListener('wheel', block)
      window.removeEventListener('touchmove', block)
    }
  }, [phase])

  // Unmount safety: stop the engine and make sure no wrapped words survive.
  useEffect(
    () => () => {
      engineRef.current?.stop()
      unwrapWords()
    },
    []
  )

  if (phase === 'idle') return null

  if (phase === 'choose') {
    return (
      <div className="tour-dialog__veil" onClick={close}>
        <div
          className="glass glass--strong tour-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Choose the magic tour's music"
          ref={dialogRef}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="tour-dialog__eyebrow">✨ The magic tour</p>
          <h2 className="h-display tour-dialog__title">Pick the mood</h2>
          <p className="tour-dialog__hint">
            A little spirit will fly you through the page, in rhythm. Fullscreen, about a minute, Esc to leave.
          </p>
          <div className="tour-dialog__families" role="tablist" aria-label="Tour style">
            <button
              type="button"
              role="tab"
              aria-selected={family === 'classic'}
              className={`tour-family${family === 'classic' ? ' is-active' : ''}`}
              onClick={() => { setFamily('classic'); setTheme('light') }}
            >
              ☀︎ Piano
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={family === 'dark'}
              className={`tour-family tour-family--dark${family === 'dark' ? ' is-active' : ''}`}
              onClick={() => { setFamily('dark'); setTheme('dark') }}
            >
              ☾ Dark
            </button>
          </div>
          <div className="tour-dialog__moods">
            {(family === 'classic' ? MOODS : DARK_MOODS).map((m) => (
              <button
                key={m.key}
                type="button"
                className={`tour-mood tour-mood--${m.key}${family === 'dark' ? ' tour-mood--darkfam' : ''}`}
                onClick={() => begin(m.key)}
              >
                <span className="tour-mood__title">{m.title}</span>
                <span className="tour-mood__piece">{m.piece}</span>
                <span className="tour-mood__blurb">{m.blurb}</span>
              </button>
            ))}
          </div>
          <button type="button" className="tour-dialog__close" onClick={close}>
            Maybe later
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="tour-stage" onClick={stopTour} role="presentation" ref={stageRef} tabIndex={-1}>
      <canvas ref={canvasRef} className="tour-canvas" />
      <p className="tour-exit-hint">Esc or click to leave</p>
    </div>
  )
}
