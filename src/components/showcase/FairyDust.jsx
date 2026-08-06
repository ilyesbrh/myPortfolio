// ── FairyDust — a slow shimmer of light rising off the glass ───────────────
// Not a firework. What reads as cheap in particle effects is uniform radial
// scatter, constant velocity, identical particles, and a whole palette at
// once. So this does the opposite:
//   · few particles, born staggered over ~0.55s instead of one pop
//   · strong ease-out physics — a fast initial bloom that decays
//     exponentially into a near-still drift, like dust settling in light
//   · soft motes (pre-rendered glow sprites) + a handful of 4-point glints,
//     as if light were catching the window's edge
//   · additive blending ('lighter'), so overlaps brighten like real light
//   · only the open project's two art hues + white — colour coherence
//
// One shared rAF loop starts lazily on the first burst and stops itself the
// instant every particle has died. No burst, no loop.
//
// <FairyDust burst={{ rect, hues, intensity, key }} /> — a new `key` fires
// one more burst. `rect` is the window's bounding box (particles rise off
// its top edge), `hues` the project's art hues (0–1), `intensity` scales
// particle count (open: 1, project switch: ~0.6).

import { useEffect, useRef } from 'react'

// Pre-rendered soft-glow sprite per colour — one 64px offscreen canvas per
// burst instead of a createRadialGradient per particle per frame.
const makeSprite = (hueDeg) => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  if (hueDeg == null) {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
    grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.4)')
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
    grad.addColorStop(0.25, `hsla(${hueDeg}, 72%, 84%, 0.55)`)
    grad.addColorStop(1, `hsla(${hueDeg}, 72%, 84%, 0)`)
  }
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return c
}

// Classic concave 4-point glint: spikes drawn with their curve control at the
// centre, so each arm tapers. Sits on a soft halo from the sprite.
const drawGlint = (ctx, sprite, x, y, r, rot, alpha) => {
  if (r <= 0.1) return
  const halo = r * 2.4
  ctx.globalAlpha = alpha * 0.5
  ctx.drawImage(sprite, x - halo, y - halo, halo * 2, halo * 2)

  ctx.globalAlpha = alpha
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.quadraticCurveTo(0, 0, r * 0.42, 0)
  ctx.quadraticCurveTo(0, 0, 0, r)
  ctx.quadraticCurveTo(0, 0, -r * 0.42, 0)
  ctx.quadraticCurveTo(0, 0, 0, -r)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
  ctx.fill()
  ctx.restore()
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
    if (!burst || !burst.rect) return
    const ctx = ctxRef.current
    if (!ctx) return

    const { rect, hues = [], intensity = 1 } = burst
    const sprites = [
      ...hues.filter((h) => h != null).map((h) => makeSprite(h * 360)),
      makeSprite(null), // white
    ]
    const white = sprites[sprites.length - 1]
    const now = performance.now()

    // ── Motes — soft glows born along the window's top edge, blooming
    //    outward-up fast and decaying into a near-still, swaying drift. ──
    const moteCount = Math.round(30 * intensity)
    for (let i = 0; i < moteCount; i++) {
      particlesRef.current.push({
        kind: 'mote',
        born: now,
        delay: Math.random() * 550, // staggered birth — no single pop
        life: 1700 + Math.random() * 900,
        x0: rect.left + Math.random() * rect.width,
        y0: rect.top + Math.random() * 24 - 10,
        vx: (Math.random() - 0.5) * 64, // px/s at birth…
        vy: -(16 + Math.random() * 58),
        tau: 480 + Math.random() * 320, // …decaying on this constant (ms)
        swayAmp: 3 + Math.random() * 7,
        swayFreq: 0.001 + Math.random() * 0.0025, // rad/ms
        twinkle: 0.003 + Math.random() * 0.005,
        phase: Math.random() * Math.PI * 2,
        // Squared bias: mostly small motes, the odd large one for depth.
        size: 0.7 + Math.random() ** 2 * 2.8,
        sprite: sprites[(Math.random() * sprites.length) | 0],
      })
    }

    // ── Glints — stationary 4-point sparks on the top edge and upper
    //    corners, scaling in and out once, rotating slowly. ──
    const glintCount = Math.round(11 * intensity)
    for (let i = 0; i < glintCount; i++) {
      const onTop = Math.random() < 0.7
      particlesRef.current.push({
        kind: 'glint',
        born: now,
        delay: Math.random() * 650,
        life: 550 + Math.random() * 500,
        x0: onTop
          ? rect.left + Math.random() * rect.width
          : (Math.random() < 0.5 ? rect.left : rect.left + rect.width) + (Math.random() - 0.5) * 10,
        y0: onTop
          ? rect.top + (Math.random() - 0.5) * 12
          : rect.top + Math.random() * rect.height * 0.4,
        maxR: 2.5 + Math.random() * 4.5,
        rotSpeed: (Math.random() - 0.5) * 0.0016, // rad/ms — slow
        phase: Math.random() * Math.PI * 2,
        sprite: white,
      })
    }

    if (runningRef.current) return // loop already draining the shared array

    runningRef.current = true
    const tick = (t) => {
      const { w, h } = sizeRef.current
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      // Additive from here on: overlapping motes brighten like light, not
      // stack like paint.
      ctx.globalCompositeOperation = 'lighter'

      const alive = []
      for (const p of particlesRef.current) {
        const age = t - p.born - p.delay
        if (age < 0) {
          alive.push(p) // not born yet — staggered start
          continue
        }
        if (age >= p.life) continue // dead — drop it, don't draw it

        const k = age / p.life

        if (p.kind === 'mote') {
          // Exponential ease-out: displacement approaches v·τ and stops.
          const drift = (p.tau / 1000) * (1 - Math.exp(-age / p.tau))
          const px = p.x0 + p.vx * drift + Math.sin(age * p.swayFreq + p.phase) * p.swayAmp * k
          const py = p.y0 + p.vy * drift - age * 0.006 // whisper of lift
          // Quick fade-in, long fade-out, gentle twinkle.
          const envelope = Math.min(age / 200, 1) * (1 - k) ** 1.5
          const alpha = envelope * (0.82 + 0.18 * Math.sin(age * p.twinkle + p.phase))
          const glowR = p.size * 6
          ctx.globalAlpha = alpha
          ctx.drawImage(p.sprite, px - glowR, py - glowR, glowR * 2, glowR * 2)
        } else {
          // Glint: sine envelope — grows, gleams, is gone.
          const env = Math.sin(Math.PI * k)
          drawGlint(
            ctx,
            p.sprite,
            p.x0,
            p.y0 - age * 0.004,
            p.maxR * env,
            p.phase + age * p.rotSpeed,
            env,
          )
        }

        alive.push(p)
      }
      particlesRef.current = alive
      ctx.globalAlpha = 1

      // The guarantee: once nothing is left to draw, the loop stops itself.
      // Dead particles are the only exit condition, so a stuck burst can
      // never leave a rAF running.
      if (alive.length > 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        ctx.globalCompositeOperation = 'source-over'
        ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h)
        runningRef.current = false
        rafRef.current = null
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [burst])

  return <canvas ref={canvasRef} className="showcase__fairy-canvas" aria-hidden="true" />
}
