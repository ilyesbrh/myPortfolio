// ── FairyDust — one <canvas> that bursts a handful of glowing particles ────
// from the showcase window's center on open / on project switch. A single
// rAF loop is shared by every burst; it starts lazily on the first burst and
// — this is the important part — stops itself the instant every particle in
// flight has died. No burst, no loop: this file never runs an animation
// frame with nothing to draw.
//
// <FairyDust burst={{ x, y, key }} />  — a new `key` fires one more burst.

import { useEffect, useRef } from 'react'

// Accent + blob palette, read from the design tokens at burst time so this
// file never hardcodes a colour that could drift from tokens.css.
const PALETTE_VARS = [
  '--accent-a',
  '--accent-b',
  '--accent-c',
  '--blob-mint',
  '--blob-sky',
  '--blob-lavender',
  '--blob-peach',
  '--blob-rose',
  '--blob-lemon',
]

const hexToRgb = (hex) => {
  const clean = hex.trim().replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const int = parseInt(full, 16)
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255]
}

export function FairyDust({ burst }) {
  const canvasRef = useRef(null)
  const ctxRef = useRef(null)
  const sizeRef = useRef({ w: 0, h: 0 })
  const particlesRef = useRef([])
  const rafRef = useRef(null)
  const runningRef = useRef(false)

  // DPR-aware canvas sizing, kept in sync with the viewport.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    ctxRef.current = ctx

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeRef.current = { w, h }
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // Stop the loop on unmount no matter what state it's in — belt and braces
  // alongside the self-stopping tick() below.
  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      runningRef.current = false
    },
    [],
  )

  useEffect(() => {
    if (!burst) return
    const canvas = canvasRef.current
    const ctx = ctxRef.current
    if (!canvas || !ctx) return

    const styles = getComputedStyle(document.documentElement)
    const palette = PALETTE_VARS.map((name) => styles.getPropertyValue(name).trim()).filter(
      (v) => v.startsWith('#'),
    )
    const rgbPalette = (palette.length ? palette : ['#7c5cff']).map(hexToRgb)

    const count = 60 + Math.floor(Math.random() * 31) // 60–90
    const now = performance.now()

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 36 + Math.random() * 96 // px/s, outward drift
      particlesRef.current.push({
        ox: burst.x,
        oy: burst.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 34, // slight upward bias
        born: now,
        life: 900 + Math.random() * 400, // 0.9–1.3s
        size: 1.4 + Math.random() * 2.4,
        rgb: rgbPalette[(Math.random() * rgbPalette.length) | 0],
      })
    }

    if (runningRef.current) return // loop already draining the shared array

    runningRef.current = true
    const tick = (t) => {
      const { w, h } = sizeRef.current
      ctx.clearRect(0, 0, w, h)

      const alive = []
      for (const p of particlesRef.current) {
        const age = t - p.born
        if (age >= p.life) continue // dead — drop it, don't draw it

        const k = age / p.life
        const sec = age / 1000
        const px = p.ox + p.vx * sec
        const py = p.oy + p.vy * sec
        const alpha = (1 - k) ** 1.4
        const size = p.size * (1 - k * 0.35)
        const [r, g, b] = p.rgb

        // Soft additive-ish glow: a radial gradient per particle rather than
        // a flat dot, so the burst reads as light rather than confetti.
        const glowR = size * 5
        const grad = ctx.createRadialGradient(px, py, 0, px, py, glowR)
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha * 0.9})`)
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(px, py, glowR, 0, Math.PI * 2)
        ctx.fill()

        alive.push(p)
      }
      particlesRef.current = alive

      // The guarantee: once nothing is left to draw, the loop stops itself.
      // No timer, no "just in case" trailing frame — dead particles are the
      // only exit condition, so a stuck burst can never leave a rAF running.
      if (alive.length > 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        runningRef.current = false
        rafRef.current = null
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [burst])

  return <canvas ref={canvasRef} className="showcase__fairy-canvas" aria-hidden="true" />
}
