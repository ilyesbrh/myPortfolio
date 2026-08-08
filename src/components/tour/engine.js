// ── Magic-tour engine ───────────────────────────────────────────────────────
// One timeline, two consumers: the Web Audio graph schedules every note up
// front, and the rAF choreography reads the same event list against
// ctx.currentTime — so highlights, pulses and fireworks land on real notes
// and the MUSIC NEVER PAUSES.
//
// Reading is paced for humans, not for the score: word highlights advance on
// note onsets but never faster than the mood's reading gap (`.____.` rather
// than `._._._`), so a phrase can let several notes pass between marks. The
// spirit glides on a soft damped spring through wandering paths (slow moods
// dance, fast moods dart) and hovers beside the phrase being read.
//
// Stops can live on OTHER PAGES: a route entry with `page` makes the engine
// navigate (hash route), wait for the new DOM, then resolve its elements —
// this is how projects 01–03 tour their own detail pages.

import { tourScrollTo } from '../../hooks/useSmoothScroll'

const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

// readGap = minimum seconds between word highlights — reading pace.
const MOTION = {
  romantic: { flyFrac: 0.42, dances: 3, wander: 0.5, swirl: 26, stiff: 26, damp: 7.5, decay: 1.5, readGap: 0.78 },
  playful: { flyFrac: 0.38, dances: 2, wander: 0.3, swirl: 10, stiff: 44, damp: 9, decay: 0.5, readGap: 0.66 },
  virtuoso: { flyFrac: 0.32, dances: 1, wander: 0.13, swirl: 0, stiff: 80, damp: 11, decay: 0.34, readGap: 0.55 },
  darkrock: { flyFrac: 0.4, dances: 2, wander: 0.3, swirl: 8, stiff: 60, damp: 10, decay: 0.4, readGap: 0.62 },
  synthwave: { flyFrac: 0.42, dances: 2, wander: 0.35, swirl: 14, stiff: 50, damp: 9, decay: 0.5, readGap: 0.66 },
  electro: { flyFrac: 0.32, dances: 1, wander: 0.12, swirl: 0, stiff: 90, damp: 12, decay: 0.3, readGap: 0.52 },
}

function chainPoint(pts, p) {
  const n = pts.length - 1
  const f = clamp(p, 0, 0.9999) * n
  const i = Math.floor(f)
  const t = f - i
  const p0 = pts[Math.max(0, i - 1)]
  const p1 = pts[i]
  const p2 = pts[Math.min(n, i + 1)]
  const p3 = pts[Math.min(n, i + 2)]
  const t2 = t * t
  const t3 = t2 * t
  return {
    x: 0.5 * (2 * p1.x + (p2.x - p0.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (3 * p1.x - p0.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * (2 * p1.y + (p2.y - p0.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (3 * p1.y - p0.y - 3 * p2.y + p3.y) * t3),
  }
}

/* Wrap text nodes in .tour-w spans so phrases can be marked one by one.
   Skips self-animating bits. unwrapWords reverses without innerHTML. */
const SKIP = 'script,style,.sr-only,.contact__email,.about__cell-num'
function wrapWords(el, out) {
  if (el.nodeType === Node.TEXT_NODE) {
    const text = el.textContent
    if (!text.trim()) return
    const frag = document.createDocumentFragment()
    for (const tok of text.split(/(\s+)/)) {
      if (!tok) continue
      if (/^\s+$/.test(tok)) frag.appendChild(document.createTextNode(tok))
      else {
        const s = document.createElement('span')
        s.className = 'tour-w'
        s.textContent = tok
        frag.appendChild(s)
        out.push(s)
      }
    }
    el.parentNode.replaceChild(frag, el)
    return
  }
  if (el.nodeType !== Node.ELEMENT_NODE || el.matches?.(SKIP)) return
  for (const child of [...el.childNodes]) wrapWords(child, out)
}

export function unwrapWords(root = document) {
  for (const s of [...root.querySelectorAll('.tour-w')]) {
    s.replaceWith(document.createTextNode(s.textContent))
  }
}

function compile(score, routeLen) {
  const u = score.unit
  const count = Math.min(routeLen, score.arrivals.length)
  const arrivalIdx = score.arrivals.slice(0, count)
  const lastIdx = arrivalIdx[arrivalIdx.length - 1]
  const melody = score.notes.slice(0, lastIdx + 1).map(([t, d, m], i) => ({
    t: t * u,
    dur: d * u,
    midi: m,
    cadence: arrivalIdx.indexOf(i),
  }))
  const bass = (score.bass ?? [])
    .filter(([t]) => t <= score.notes[lastIdx][0] + 1e-6)
    .map(([t, d, m]) => ({ t: t * u, dur: d * u, midi: m }))
  const cadences = melody.filter((e) => e.cadence >= 0)
  const finaleStart = cadences[cadences.length - 1].t + 0.7
  return { melody, bass, cadences, finaleStart, total: finaleStart + 4.6 }
}

export function startTour({ ctx, canvas, moodKey, route, score, navigate, samples, onDone }) {
  const motion = MOTION[moodKey]
  const color = score.color
  const timeline = compile(score, route.length)

  const segments = timeline.cadences.map((cad, k) => {
    const start = k === 0 ? 0 : timeline.cadences[k - 1].t
    const ff = route[k]?.page ? motion.flyFrac * 0.7 : motion.flyFrac
    const flyEnd = start + (cad.t - start) * ff
    const readNotes = timeline.melody.filter((e) => e.t > flyEnd && e.t < cad.t - 1e-6)
    const land = readNotes[0]?.t ?? cad.t
    return { k, start, land, end: cad.t, spec: route[k], el: null, words: [], chunk: 1 }
  })

  document.documentElement.style.setProperty('--tour-glow', color.glow)
  document.documentElement.style.setProperty('--tour-glow-soft', hexA(color.glow, 0.2))
  document.documentElement.style.setProperty('--tour-ink', color.ember)

  // ── Audio ──
  const master = ctx.createGain()
  master.gain.value = 0.6
  const shimmer = ctx.createDelay(1)
  shimmer.delayTime.value = 0.27
  const fb = ctx.createGain()
  fb.gain.value = 0.22
  const wet = ctx.createGain()
  wet.gain.value = 0.07
  shimmer.connect(fb).connect(shimmer)
  shimmer.connect(wet).connect(master)
  const dry = ctx.createGain()
  dry.connect(master)
  dry.connect(shimmer)
  master.connect(ctx.destination)

  // Real piano when samples decoded (Salamander Grand, CC-BY Alexander
  // Holm — nearest sample repitched via playbackRate); synth fallback keeps
  // the tour alive offline.
  const sampleMidis = samples ? [...samples.keys()].sort((a, b) => a - b) : []

  // Electro voices (dark family): detuned saw/square lead through a closing
  // lowpass, square sub bass, and synthesized kick/snare/hat.
  let noiseBuf = null
  const noiseSrc = () => {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate)
      const d = noiseBuf.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    const src = ctx.createBufferSource()
    src.buffer = noiseBuf
    return src
  }
  const electroVoice = (when, midi, dur, gain, part) => {
    const tone = score.tone
    const stopAt = when + Math.max(dur, 0.12) + 0.12
    if (part === 'bass') {
      const osc = ctx.createOscillator()
      const lp = ctx.createBiquadFilter()
      const g = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = midiHz(midi)
      lp.type = 'lowpass'
      lp.frequency.value = 340
      g.gain.setValueAtTime(0.0001, when)
      g.gain.linearRampToValueAtTime(gain * 1.6, when + 0.01)
      g.gain.linearRampToValueAtTime(0.0001, stopAt)
      osc.connect(lp).connect(g).connect(dry)
      osc.start(when)
      osc.stop(stopAt + 0.05)
      return
    }
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(tone.cutoff * 2.2, when)
    lp.frequency.exponentialRampToValueAtTime(tone.cutoff, when + Math.min(Math.max(dur, 0.1), 0.3))
    lp.Q.value = 5
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, when)
    g.gain.linearRampToValueAtTime(tone.gain * gain * 2, when + 0.006)
    g.gain.setValueAtTime(tone.gain * gain * 2, when + Math.max(dur * 0.7, 0.05))
    g.gain.linearRampToValueAtTime(0.0001, stopAt)
    for (const det of [-tone.detune, tone.detune]) {
      const osc = ctx.createOscillator()
      osc.type = tone.wave
      osc.frequency.value = midiHz(midi)
      osc.detune.value = det
      osc.connect(lp)
      osc.start(when)
      osc.stop(stopAt + 0.05)
    }
    lp.connect(g).connect(dry)
  }
  const scheduleDrum = (when, type) => {
    if (type === 'kick') {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(130, when)
      osc.frequency.exponentialRampToValueAtTime(42, when + 0.11)
      g.gain.setValueAtTime(0.5, when)
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.22)
      osc.connect(g).connect(dry)
      osc.start(when)
      osc.stop(when + 0.26)
    } else if (type === 'snare') {
      const n = noiseSrc()
      const bp = ctx.createBiquadFilter()
      const g = ctx.createGain()
      bp.type = 'bandpass'
      bp.frequency.value = 1900
      g.gain.setValueAtTime(0.3, when)
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.16)
      n.connect(bp).connect(g).connect(dry)
      n.start(when)
      n.stop(when + 0.2)
    } else {
      const n = noiseSrc()
      const hp = ctx.createBiquadFilter()
      const g = ctx.createGain()
      hp.type = 'highpass'
      hp.frequency.value = 7400
      g.gain.setValueAtTime(0.11, when)
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.05)
      n.connect(hp).connect(g).connect(dry)
      n.start(when)
      n.stop(when + 0.08)
    }
  }
  const scheduleNote = (when, midi, dur, decay, gain, part) => {
    if (score.style === 'electro') {
      electroVoice(when, midi, dur, gain, part)
      return
    }
    if (sampleMidis.length) {
      let nearest = sampleMidis[0]
      for (const m of sampleMidis) if (Math.abs(m - midi) < Math.abs(nearest - midi)) nearest = m
      const src = ctx.createBufferSource()
      src.buffer = samples.get(nearest)
      src.playbackRate.value = Math.pow(2, (midi - nearest) / 12)
      const g = ctx.createGain()
      const ring = clamp(dur + decay * 2.4, 0.5, 4)
      g.gain.setValueAtTime(gain * 1.5, when)
      g.gain.setValueAtTime(gain * 1.5, when + ring * 0.55)
      g.gain.linearRampToValueAtTime(0.0001, when + ring)
      src.connect(g).connect(dry)
      src.start(when)
      src.stop(when + ring + 0.05)
      return
    }
    for (const [ratio, level, dk] of [[1, gain, decay], [4, gain * 0.18, decay * 0.35]]) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = midiHz(midi) * ratio
      g.gain.setValueAtTime(0.0001, when)
      g.gain.exponentialRampToValueAtTime(Math.max(level, 0.001), when + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0004, when + dk)
      osc.connect(g).connect(dry)
      osc.start(when)
      osc.stop(when + Math.max(dur, dk) + 0.1)
    }
  }
  const t0 = ctx.currentTime + 1.5
  for (const e of timeline.melody) scheduleNote(t0 + e.t, e.midi, e.dur, motion.decay, 0.5, 'lead')
  for (const e of timeline.bass) scheduleNote(t0 + e.t, e.midi, e.dur, motion.decay * 2.2, 0.16, 'bass')
  if (score.drums) for (const [dt, type] of score.drums) scheduleDrum(t0 + dt * score.unit, type)

  const onVis = () => {
    if (document.hidden) ctx.suspend().catch(() => {})
    else ctx.resume().catch(() => {})
  }
  document.addEventListener('visibilitychange', onVis)

  // ── Canvas ──
  // Finale fireworks draw onto an offscreen canvas that FADES instead of
  // clearing — every spark drags a persistent streak (the classic canvas-
  // fireworks trail trick), which is what makes shells read dense and bushy.
  const fw = { cv: document.createElement('canvas'), parts: [] }
  const fwCtx = fw.cv.getContext('2d')
  // Dark family: all effects render into a low-res canvas upscaled with
  // smoothing off — smooth glow becomes chunky arcade light for free.
  const pixel = !!score.pixel
  const PXS = 0.16
  const pcv = document.createElement('canvas')
  const pctx = pcv.getContext('2d')
  if (pixel) document.documentElement.classList.add('tour-dark')
  const g2 = canvas.getContext('2d')
  let dpr = 1
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    g2.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (pixel) {
      pcv.width = Math.max(2, Math.round(innerWidth * PXS))
      pcv.height = Math.max(2, Math.round(innerHeight * PXS))
      pctx.setTransform(PXS, 0, 0, PXS, 0, 0)
      fw.cv.width = pcv.width
      fw.cv.height = pcv.height
      fwCtx.setTransform(PXS, 0, 0, PXS, 0, 0)
    } else {
      fw.cv.width = canvas.width
      fw.cv.height = canvas.height
      fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
  }
  resize()
  addEventListener('resize', resize)

  // ── State ──
  const rectOf = (el) => el.getBoundingClientRect()
  const center = (el) => {
    const r = rectOf(el)
    return { x: r.left + r.width / 2, y: clamp(r.top + r.height / 2, 80, innerHeight - 80) }
  }
  const wanderPlans = segments.map((s, k) => {
    const n = motion.dances + (k % 2)
    return Array.from({ length: n }, (_, i) => ({
      frac: (i + 1) / (n + 1) + (Math.random() - 0.5) * 0.1,
      perp: (i % 2 === 0 ? 1 : -1) * (0.5 + Math.random() * 0.5) * motion.wander,
    }))
  })

  const spirit = { x: innerWidth / 2, y: innerHeight + 80, vx: 0, vy: 0, visible: true }
  const beat = score.unit * 2
  const q = (t) => Math.ceil(t / beat) * beat // quantize to the beat grid
  const shells = [
    { t: q(timeline.finaleStart + 1.1), dx: 0, dy: -40, done: false },
    { t: q(timeline.finaleStart + 1.9), dx: -innerWidth * 0.22, dy: 30, done: false },
    { t: q(timeline.finaleStart + 2.7), dx: innerWidth * 0.22, dy: -10, done: false },
  ]
  const anchor = { x: innerWidth / 2, y: innerHeight, set: false } // smoothed hover target
  const history = []
  const sparks = []
  const plume = []
  const blocks = []
  let beatPulse = 0
  let melodyCursor = 0
  let currentSeg = -1
  let currentPage = null // null = home
  let wordCursor = 0
  let litWords = []
  let hotWord = null
  let prevStopPos = { x: innerWidth / 2, y: innerHeight - 140 }
  let raf = 0
  let dead = false
  let lastFrame = performance.now()

  tourScrollTo(0, { immediate: true })

  const clearWords = () => {
    for (const w of litWords) w.classList.remove('tour-w-on', 'tour-w-hot')
    litWords = []
    hotWord = null
  }

  /* Resolve a segment's stop element on the CURRENT page, retrying across
     frames while a freshly-navigated page mounts. */
  const resolveSeg = (seg, tries = 0) => {
    if (dead || currentSeg !== seg.k) return
    let el = null
    for (const s of seg.spec.sel) {
      el = document.querySelector(s)
      if (el) break
    }
    if (!el) {
      if (tries < 90) requestAnimationFrame(() => resolveSeg(seg, tries + 1))
      return
    }
    seg.el = el
    seg.words = []
    for (const s of seg.spec.read) {
      for (const node of document.querySelectorAll(s)) wrapWords(node, seg.words)
    }
    seg.orbitEl = null
    for (const sel of seg.spec.orbit ?? []) {
      seg.orbitEl = document.querySelector(sel)
      if (seg.orbitEl) break
    }
    // The genie reads by sweeping under the words, strictly in order, at a
    // human pace — never faster than 7 words/second, happily slower when
    // the phrase allows. If an image orbit follows, time is reserved for it;
    // whatever doesn't fit the window stays unread.
    const readDur = Math.max(seg.end - seg.land, 0.1)
    const orbitReserve = seg.orbitEl ? Math.min(3.4, readDur * 0.5) : 0
    seg.readStep = clamp((readDur - orbitReserve) / Math.max(seg.words.length, 1), 1 / 7, 1.5)
    seg.orbitAt = seg.land + (readDur - orbitReserve)
    seg.orbiting = false
    const now = ctx.currentTime - t0
    const flyDur = Math.max(seg.land - now, 0.9)
    const stopH = rectOf(el).height
    tourScrollTo(el, {
      duration: clamp(flyDur * 0.94, 1.4, 4.5),
      offset: -Math.max(120, (innerHeight - Math.min(stopH, innerHeight * 0.65)) / 2),
      easing: (t) => 1 - Math.pow(1 - t, 3),
    })
  }

  const enterSeg = (k) => {
    const seg = segments[k]
    if (segments[currentSeg]?.el) prevStopPos = center(segments[currentSeg].el)
    currentSeg = k
    wordCursor = 0
    clearWords()
    anchor.set = false
    const targetPage = seg.spec.page ?? null
    if (targetPage !== currentPage) {
      currentPage = targetPage
      navigate(targetPage)
      prevStopPos = { x: innerWidth / 2, y: innerHeight * 0.7 }
    }
    resolveSeg(seg)
  }

  const ignite = (seg) => {
    if (wordCursor >= seg.words.length) return
    litWords[litWords.length - 1]?.classList.remove('tour-w-hot')
    const w = seg.words[wordCursor++]
    w.classList.add('tour-w-on', 'tour-w-hot')
    litWords.push(w)
    hotWord = w
    beatPulse = Math.max(beatPulse, 0.5)
    if (wordCursor % 2 === 0) {
      const r = w.getBoundingClientRect()
      twinkle(r.left + r.width / 2, r.bottom + 4)
    }
  }

  const twinkle = (x, y) => {
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = 18 + Math.random() * 44
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, life: 1, fade: 1.7, r: 0.7 + Math.random() * 1.2 })
    }
  }

  const burst = (el, big) => {
    if (!el) return
    const r = rectOf(el)
    const cx = r.left + r.width / 2
    const cy = clamp(r.top + r.height / 2, 60, innerHeight - 60)
    const n = big ? 70 : 24
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = (big ? 80 : 45) + Math.random() * (big ? 220 : 100)
      sparks.push({
        x: cx, y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (big ? 55 : 18),
        life: 1,
        fade: 0.9 + Math.random() * 1.1,
        r: 1 + Math.random() * (big ? 2.4 : 1.6),
      })
    }
    if (sparks.length > 420) sparks.splice(0, sparks.length - 420)
    for (let i = 0; i < (big ? 3 : 1); i++) {
      blocks.push({
        x: cx + (Math.random() - 0.5) * Math.min(r.width, 360) * 0.5,
        y: cy,
        vx: (Math.random() - 0.5) * 60,
        vy: -140 - Math.random() * 140,
        rot: (Math.random() - 0.5) * 0.9,
        vr: (Math.random() - 0.5) * 2.2,
        w: 8 + Math.random() * 11,
        life: 1,
        ember: true,
      })
    }
    if (big) {
      const card = el.closest('.glass, .work__row, .pp-slab__pane')
      if (card) {
        card.classList.remove('tour-ripple')
        void card.offsetWidth
        card.classList.add('tour-ripple')
      }
    }
  }

  const spawnShell = (x, y) => {
    const palette = [color.core, color.glow, color.glow, color.ember]
    const n = 230
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      // Two speed rings + jitter → a full body with a bright rim, not a shell
      const ring = Math.random() < 0.72 ? Math.random() : 0.85 + Math.random() * 0.15
      const sp = 60 + ring * 340
      fw.parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        fade: 0.34 + Math.random() * 0.22,
        r: 1 + Math.random() * 1.6,
        c: palette[(Math.random() * palette.length) | 0],
        born: performance.now(),
      })
    }
    beatPulse = 1
  }

  const segPath = (seg) => {
    const to = seg.el ? center(seg.el) : { x: innerWidth / 2, y: innerHeight * 0.45 }
    const from = prevStopPos
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const span = Math.min(len, Math.min(innerWidth, innerHeight) * 0.8)
    // Keep wander inside the viewport: a narrow (mobile) screen has little
    // horizontal room, so an unclamped perpendicular swing flings the genie
    // off the sides. mx/my leave a margin for the glow.
    const mx = Math.min(46, innerWidth * 0.12)
    const my = 70
    const pts = [from]
    for (const w of wanderPlans[seg.k]) {
      pts.push({
        x: clamp(from.x + dx * w.frac + nx * w.perp * span, mx, innerWidth - mx),
        y: clamp(from.y + dy * w.frac + ny * w.perp * span, my, innerHeight - my),
      })
    }
    pts.push(to)
    return pts
  }

  const frame = () => {
    if (dead) return
    const nowMs = performance.now()
    const dt = Math.min((nowMs - lastFrame) / 1000, 0.05)
    lastFrame = nowMs
    const now = ctx.currentTime - t0

    // ── Consume the timeline against the audio clock ──
    while (melodyCursor < timeline.melody.length && timeline.melody[melodyCursor].t <= now) {
      const e = timeline.melody[melodyCursor++]
      const seg = segments[currentSeg]
      if (e.cadence >= 0) {
        beatPulse = 1
        const segC = segments[e.cadence]
        burst(segC?.orbiting ? segC.orbitEl : segC?.el, true)
      } else if (seg && now < seg.land && melodyCursor % 3 === 0) {
        blocks.push({
          x: spirit.x, y: spirit.y,
          vx: (Math.random() - 0.5) * 14,
          vy: -26 - Math.random() * 18,
          rot: (Math.random() - 0.5) * 0.6,
          vr: (Math.random() - 0.5) * 1.2,
          w: 4 + Math.random() * 6,
          life: 1,
        })
        if (blocks.length > 50) blocks.shift()
      }
    }

    let segIdx = 0
    for (let k = 0; k < segments.length; k++) if (now >= segments[k].start) segIdx = k
    if (segIdx !== currentSeg && now < timeline.total - 3 && now >= 0) enterSeg(segIdx)
    const seg = segments[currentSeg] ?? segments[0]
    const outro = now > timeline.finaleStart

    // ── Reading sweep: strictly ordered, time-paced, ≤7 words/s ──
    if (!outro && now >= 0 && now >= seg.land) {
      const readClock = Math.min(now, seg.orbitAt ?? now)
      const due = Math.min(seg.words.length, Math.floor((readClock - seg.land) / seg.readStep) + 1)
      while (wordCursor < due) ignite(seg)
      if (seg.orbitEl && !seg.orbiting && now >= seg.orbitAt) {
        seg.orbiting = true
        seg.orbitT0 = now
        const r = rectOf(seg.orbitEl)
        tourScrollTo(seg.orbitEl, {
          duration: 1.3,
          offset: -Math.max(110, (innerHeight - Math.min(r.height, innerHeight * 0.7)) / 2),
          easing: (t) => 1 - Math.pow(1 - t, 3),
        })
      }
    }

    // ── Spirit target ──
    let tx
    let ty
    if (now < 0) {
      const p = smooth(clamp((now + 1.5) / 1.5, 0, 1))
      tx = innerWidth / 2
      ty = lerp(innerHeight + 80, innerHeight - 170, p)
    } else if (outro) {
      // Finale: glide to center stage, then vanish into the first shell.
      tx = innerWidth / 2
      ty = innerHeight * 0.42
      for (const sh of shells) {
        if (!sh.done && now >= sh.t) {
          sh.done = true
          spawnShell(
            sh.dx === 0 && spirit.visible ? spirit.x : innerWidth / 2 + sh.dx,
            sh.dy === -40 && spirit.visible ? spirit.y : innerHeight * 0.42 + sh.dy
          )
          spirit.visible = false
        }
      }
    } else if (now >= seg.land) {
      // Reading: hover BELOW the current word like a slow underline cursor;
      // orbiting: trace a gentle ellipse around the image.
      let ax
      let ay
      if (seg.orbiting && seg.orbitEl) {
        const r = rectOf(seg.orbitEl)
        const a = -Math.PI / 2 + (now - (seg.orbitT0 ?? now)) * 1.6
        ax = clamp(r.left + r.width / 2 + Math.cos(a) * (r.width / 2 + 30), 40, innerWidth - 40)
        ay = clamp(r.top + r.height / 2 + Math.sin(a) * (r.height / 2 + 24), 60, innerHeight - 60)
      } else if (hotWord) {
        const hr = hotWord.getBoundingClientRect()
        ax = clamp(hr.left + hr.width / 2, 50, innerWidth - 50)
        ay = clamp(hr.bottom + 16, 80, innerHeight - 60)
      } else if (seg.el) {
        const c = center(seg.el)
        ax = c.x
        ay = c.y - 40
      } else {
        ax = anchor.x
        ay = anchor.y
      }
      if (!anchor.set) {
        anchor.x = ax
        anchor.y = ay
        anchor.set = true
      } else {
        const ease = 1 - Math.exp(-dt * 3)
        anchor.x += (ax - anchor.x) * ease
        anchor.y += (ay - anchor.y) * ease
      }
      tx = anchor.x + Math.sin(now * 1.8) * 6
      ty = anchor.y + Math.cos(now * 2.3) * 4
    } else {
      const p = smooth(clamp((now - seg.start) / (seg.land - seg.start || 1), 0, 1))
      const pos = chainPoint(segPath(seg), p)
      tx = pos.x
      ty = pos.y
      if (motion.swirl) {
        const fade = Math.sin(p * Math.PI)
        tx += Math.sin(now * 1.4 + seg.k) * motion.swirl * fade
        ty += Math.sin(now * 2.1 + seg.k * 2) * motion.swirl * 0.7 * fade
      }
      const mx = Math.min(46, innerWidth * 0.12)
      tx = clamp(tx, mx, innerWidth - mx)
      ty = clamp(ty, 70, innerHeight - 70)
    }

    spirit.vx += ((tx - spirit.x) * motion.stiff - spirit.vx * motion.damp) * dt
    spirit.vy += ((ty - spirit.y) * motion.stiff - spirit.vy * motion.damp) * dt
    spirit.x += spirit.vx * dt
    spirit.y += spirit.vy * dt
    beatPulse = Math.max(0, beatPulse - dt * 2.6)

    history.push({ x: spirit.x, y: spirit.y })
    if (history.length > 30) history.shift()
    const speed = Math.hypot(spirit.vx, spirit.vy)
    if (!outro && now > -1.3 && (speed > 50 || Math.random() < 0.3)) {
      plume.push({
        x: spirit.x + (Math.random() - 0.5) * 7,
        y: spirit.y + (Math.random() - 0.5) * 7,
        vx: (Math.random() - 0.5) * 10 - spirit.vx * 0.03,
        vy: -14 - Math.random() * 20,
        life: 1,
        fade: 0.85 + Math.random() * 0.6,
        r: 0.7 + Math.random() * 1.6,
      })
      if (plume.length > 220) plume.splice(0, 10)
    }

    // ── Render ──
    g2.clearRect(0, 0, innerWidth, innerHeight)
    let fx = g2
    if (pixel) {
      // Dark family renders through the low-res canvas — clean dark page,
      // chunky neon light, no fog.
      pctx.clearRect(0, 0, innerWidth, innerHeight)
      fx = pctx
    }

    if (history.length > 2) {
      for (let i = 1; i < history.length; i++) {
        const a = history[i - 1]
        const b = history[i]
        const f = i / history.length
        fx.strokeStyle = hexA(color.glow, 0.16 * f)
        fx.lineWidth = 0.5 + f * 7
        fx.lineCap = 'round'
        fx.beginPath()
        fx.moveTo(a.x, a.y)
        fx.lineTo(b.x, b.y)
        fx.stroke()
      }
    }

    step(plume, dt, (p) => {
      fx.fillStyle = hexA(color.glow, 0.5 * p.life)
      fx.beginPath()
      fx.arc(p.x, p.y, p.r * p.life + 0.3, 0, Math.PI * 2)
      fx.fill()
    })
    step(sparks, dt, (p) => {
      p.vy += 290 * dt
      p.vx *= 1 - 1.6 * dt
      fx.fillStyle = hexA(color.ember, 0.8 * p.life)
      fx.beginPath()
      fx.arc(p.x, p.y, p.r * p.life + 0.3, 0, Math.PI * 2)
      fx.fill()
    })
    step(blocks, dt, (b) => {
      b.vy += (b.ember ? 210 : 24) * dt
      b.rot += b.vr * dt
      fx.save()
      fx.translate(b.x, b.y)
      fx.rotate(b.rot)
      fx.shadowColor = hexA(color.glow, 0.5)
      fx.shadowBlur = 8
      fx.fillStyle = hexA(b.ember ? color.ember : color.glow, (b.ember ? 0.85 : 0.55) * b.life)
      roundRect(g2, -b.w / 2, -b.w * 0.7, b.w, b.w * 1.4, 3)
      fx.fill()
      fx.restore()
    }, 0.6)

    // Fireworks: fade the offscreen layer (streaks persist), draw sparks
    // additively with flicker, then composite onto the stage.
    if (fw.parts.length) {
      fwCtx.globalCompositeOperation = 'destination-out'
      fwCtx.fillStyle = 'rgba(0,0,0,0.13)'
      fwCtx.fillRect(0, 0, innerWidth, innerHeight)
      fwCtx.globalCompositeOperation = 'lighter'
      for (let i = fw.parts.length - 1; i >= 0; i--) {
        const p = fw.parts[i]
        p.life -= dt * p.fade
        if (p.life <= 0) {
          fw.parts.splice(i, 1)
          continue
        }
        p.vy += 84 * dt
        p.vx *= 1 - 0.9 * dt
        p.vy *= 1 - 0.9 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (Math.random() < 0.24) continue // flicker — sparks shimmer
        const young = performance.now() - p.born < 90
        fwCtx.fillStyle = young ? 'rgba(255,255,255,0.95)' : hexA(p.c, 0.85 * p.life)
        fwCtx.beginPath()
        fwCtx.arc(p.x, p.y, p.r * (0.5 + p.life * 0.7), 0, Math.PI * 2)
        fwCtx.fill()
      }
      fx.save()
      fx.setTransform(1, 0, 0, 1, 0, 0)
      fx.imageSmoothingEnabled = false
      fx.drawImage(fw.cv, 0, 0, fx === g2 ? canvas.width : pcv.width, fx === g2 ? canvas.height : pcv.height)
      fx.restore()
    }

    // The spirit: colored bloom (shadowBlur), saturated halo, white-hot
    // core, three orbiting motes — deep enough hues to read on a light page.
    const pulse = 1 + beatPulse * 0.25
    if (spirit.visible) {
    const stretch = clamp(speed / 1200, 0, 0.35)
    const ang = Math.atan2(spirit.vy, spirit.vx)
    fx.save()
    fx.translate(spirit.x, spirit.y)
    fx.rotate(ang)
    fx.scale(1 + stretch, 1 - stretch * 0.4)
    fx.shadowColor = hexA(color.glow, 0.85)
    fx.shadowBlur = 16 * pulse
    const halo = fx.createRadialGradient(0, 0, 0, 0, 0, 20 * pulse)
    halo.addColorStop(0, hexA(color.core, 0.85))
    halo.addColorStop(0.5, hexA(color.glow, 0.85))
    halo.addColorStop(1, hexA(color.glow, 0))
    fx.fillStyle = halo
    fx.beginPath()
    fx.arc(0, 0, 20 * pulse, 0, Math.PI * 2)
    fx.fill()
    fx.shadowBlur = 0
    fx.fillStyle = 'rgba(255,255,255,0.8)'
    fx.beginPath()
    fx.arc(0, 0, 2.8 + beatPulse * 1.4, 0, Math.PI * 2)
    fx.fill()
    fx.restore()
    for (let i = 0; i < 3; i++) {
      const oa = now * (1.9 + i * 0.45) + (i * Math.PI * 2) / 3
      const orx = 18 + i * 6
      fx.fillStyle = hexA(color.ember, 0.75)
      fx.beginPath()
      fx.arc(spirit.x + Math.cos(oa) * orx, spirit.y + Math.sin(oa) * orx * 0.6, 1.4, 0, Math.PI * 2)
      fx.fill()
    }
    }

    if (pixel) {
      g2.save()
      g2.setTransform(1, 0, 0, 1, 0, 0)
      g2.imageSmoothingEnabled = false
      g2.drawImage(pcv, 0, 0, canvas.width, canvas.height)
      g2.restore()
    }

    if (now > timeline.total) {
      end()
      return
    }
    raf = requestAnimationFrame(frame)
  }

  const step = (arr, dt, draw, fadeScale = 1) => {
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i]
      p.life -= dt * (p.fade ?? 1) * fadeScale
      if (p.life <= 0) {
        arr.splice(i, 1)
        continue
      }
      p.x += (p.vx ?? 0) * dt
      p.y += (p.vy ?? 0) * dt
      draw(p)
    }
  }

  const end = () => {
    if (dead) return
    dead = true
    cancelAnimationFrame(raf)
    removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', onVis)
    try {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.3)
    } catch {}
    setTimeout(() => ctx.close().catch(() => {}), 1200)
    clearWords()
    unwrapWords()
    document.querySelectorAll('.tour-ripple').forEach((n) => n.classList.remove('tour-ripple'))
    document.documentElement.classList.remove('tour-dark')
    document.documentElement.style.removeProperty('--tour-glow')
    document.documentElement.style.removeProperty('--tour-glow-soft')
    document.documentElement.style.removeProperty('--tour-ink')
    if (currentPage !== null) navigate(null) // stranded on a project page → home
    onDone()
  }

  raf = requestAnimationFrame(frame)
  return { stop: end }
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${clamp(a, 0, 1)})`
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}
