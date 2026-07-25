import * as THREE from 'three'

/**
 * Every shape returns a Float32Array of length count*4 laid out as
 * (x, y, z, w) where w is a per-particle random seed carried into the shaders.
 *
 * Shapes are generated once on the CPU and uploaded as DataTextures, then the
 * GPGPU velocity pass blends between two of them at a time. That keeps the
 * per-frame cost at exactly two texture fetches no matter how many shapes exist.
 */

const TAU = Math.PI * 2

function alloc(count) {
  return new Float32Array(count * 4)
}

/** Fibonacci sphere — the most even point distribution you can get cheaply. */
function sphere(count, radius = 2.75, thickness = 0.16) {
  const out = alloc(count)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    const shell = radius * (1 + (Math.random() - 0.5) * thickness)
    out[i * 4 + 0] = Math.cos(theta) * r * shell
    out[i * 4 + 1] = y * shell
    out[i * 4 + 2] = Math.sin(theta) * r * shell
    out[i * 4 + 3] = Math.random()
  }
  return out
}

/** (2,3) torus knot with a soft tube radius — reads as a woven ribbon. */
function torusKnot(count, scale = 1.15, p = 2, q = 3) {
  const out = alloc(count)
  const tube = 0.42
  for (let i = 0; i < count; i++) {
    const t = (i / count) * TAU * p
    const r = 1.6 + 0.8 * Math.cos((q * t) / p)
    const x = r * Math.cos(t)
    const y = 0.8 * Math.sin((q * t) / p)
    const z = r * Math.sin(t)

    // Random point in a ball around the curve → a tube, not a wire.
    const u = Math.random() * TAU
    const v = Math.acos(2 * Math.random() - 1)
    const rr = tube * Math.cbrt(Math.random())

    out[i * 4 + 0] = (x + rr * Math.sin(v) * Math.cos(u)) * scale
    out[i * 4 + 1] = (y + rr * Math.sin(v) * Math.sin(u)) * scale * 1.5
    out[i * 4 + 2] = (z + rr * Math.cos(v)) * scale
    out[i * 4 + 3] = Math.random()
  }
  return out
}

/** Logarithmic-spiral galaxy: dense bulge, four arms, vertical falloff. */
function galaxy(count, radius = 4.2, arms = 4) {
  const out = alloc(count)
  const spin = 1.45
  for (let i = 0; i < count; i++) {
    const t = Math.pow(Math.random(), 0.62) // bias toward the core
    const r = t * radius
    const branch = ((i % arms) / arms) * TAU
    const angle = branch + r * spin

    const scatter = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1)
    const spread = 0.34 * r + 0.12

    out[i * 4 + 0] = Math.cos(angle) * r + scatter * spread
    out[i * 4 + 1] = scatter * spread * 0.4 + (Math.random() - 0.5) * 0.12
    out[i * 4 + 2] = Math.sin(angle) * r + scatter * spread
    out[i * 4 + 3] = Math.random()
  }
  return out
}

/** Rippled lattice — the "engineering" shape: ordered, gridded, precise. */
function lattice(count, size = 6.4) {
  const out = alloc(count)
  const side = Math.ceil(Math.sqrt(count))
  for (let i = 0; i < count; i++) {
    const gx = (i % side) / (side - 1)
    const gz = Math.floor(i / side) / (side - 1)
    const x = (gx - 0.5) * size
    const z = (gz - 0.5) * size
    const d = Math.sqrt(x * x + z * z)
    const y = Math.sin(d * 1.9 - 0.6) * Math.exp(-d * 0.28) * 1.5

    out[i * 4 + 0] = x + (Math.random() - 0.5) * 0.035
    out[i * 4 + 1] = y * 1.1 + (Math.random() - 0.5) * 0.06
    out[i * 4 + 2] = z + (Math.random() - 0.5) * 0.035
    out[i * 4 + 3] = Math.random()
  }
  return out
}

/**
 * Rasterises text to an offscreen canvas and samples the lit pixels.
 * Falls back to a sphere if the 2D context is unavailable.
 */
function textShape(count, text, { width = 1024, height = 256, worldWidth = 7.5 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return sphere(count)

  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Shrink to fit rather than trusting a hardcoded size.
  let size = height * 0.78
  ctx.font = `700 ${size}px Inter, Helvetica, Arial, sans-serif`
  while (ctx.measureText(text).width > width * 0.92 && size > 8) {
    size *= 0.94
    ctx.font = `700 ${size}px Inter, Helvetica, Arial, sans-serif`
  }
  ctx.fillText(text, width / 2, height / 2)

  const data = ctx.getImageData(0, 0, width, height).data
  const hits = []
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4] > 128) hits.push(x, y)
    }
  }
  if (hits.length < 8) return sphere(count)

  const out = alloc(count)
  const n = hits.length / 2
  const scale = worldWidth / width
  for (let i = 0; i < count; i++) {
    const h = (Math.random() * n) | 0
    const px = hits[h * 2] + Math.random()
    const py = hits[h * 2 + 1] + Math.random()
    out[i * 4 + 0] = (px - width / 2) * scale
    out[i * 4 + 1] = -(py - height / 2) * scale
    out[i * 4 + 2] = (Math.random() - 0.5) * 0.5
    out[i * 4 + 3] = Math.random()
  }
  return out
}

export const SHAPE_COUNT = 5

/** Section index → shape. Order matches the DOM section order. */
export function buildShapes(count, label = 'ILIES') {
  return [
    sphere(count),
    torusKnot(count),
    galaxy(count),
    lattice(count),
    textShape(count, label),
  ]
}

/** Wraps a shape array in a DataTexture the GPGPU pass can sample. */
export function toDataTexture(array, width, height) {
  const tex = new THREE.DataTexture(array, width, height, THREE.RGBAFormat, THREE.FloatType)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}
