// ── Magic-tour scores ───────────────────────────────────────────────────────
// Hand-arranged public-domain melodies as note data: [startUnit, durUnits,
// midi]. `unit` is the seconds-per-unit grid the piece runs on; `arrivals`
// are note INDICES at phrase cadences — the spirit lands on a tour stop
// there, the melody holds, and the element ripples. The synth and the
// choreography both compile from this one timeline, which is what keeps the
// spirit note-perfect with the music.

// Für Elise — A section (Beethoven), 3/8 poco moto. Gentle, floating.
const furElise = {
  name: 'Für Elise',
  unit: 0.24, // sixteenth
  color: { core: '#fff6e2', glow: '#e59f2e', ember: '#e08a1f' },
  hold: 1.9,
  notes: [
    // phrase 1
    [0, 1, 76], [1, 1, 75], [2, 1, 76], [3, 1, 75], [4, 1, 76], [5, 1, 71], [6, 1, 74], [7, 1, 72],
    [8, 2, 69], [11, 1, 60], [12, 1, 64], [13, 1, 69],
    [14, 2, 71], [17, 1, 64], [18, 1, 68], [19, 1, 71],
    [20, 3, 72], // ← arrival 1
    // phrase 2
    [24, 1, 76], [25, 1, 75], [26, 1, 76], [27, 1, 75], [28, 1, 76], [29, 1, 71], [30, 1, 74], [31, 1, 72],
    [32, 2, 69], [35, 1, 60], [36, 1, 64], [37, 1, 69],
    [38, 2, 71], [41, 1, 64], [42, 1, 72], [43, 1, 71],
    [44, 4, 69], // ← arrival 2
    // B phrase
    [49, 1, 71], [50, 1, 72], [51, 1, 74],
    [52, 3, 76], [55, 1, 67], [56, 1, 77], [57, 1, 76],
    [58, 3, 74], [61, 1, 65], [62, 1, 76], [63, 1, 74],
    [64, 3, 72], // ← arrival 3
    [67, 1, 64], [68, 1, 74], [69, 1, 72],
    [70, 4, 71], // ← arrival 4
    // A returns
    [75, 1, 76], [76, 1, 75], [77, 1, 76], [78, 1, 75], [79, 1, 76], [80, 1, 71], [81, 1, 74], [82, 1, 72],
    [83, 2, 69], [86, 1, 60], [87, 1, 64], [88, 1, 69],
    [89, 2, 71], [92, 1, 64], [93, 1, 68], [94, 1, 71],
    [95, 3, 72], // ← arrival 5
    [99, 1, 76], [100, 1, 75], [101, 1, 76], [102, 1, 75], [103, 1, 76], [104, 1, 71], [105, 1, 74], [106, 1, 72],
    [107, 2, 69], [110, 1, 60], [111, 1, 64], [112, 1, 69],
    [113, 2, 71], [116, 1, 64], [117, 1, 72], [118, 1, 71],
    [119, 4, 69], // ← arrival 6
    // coda echo
    [124, 1, 76], [125, 1, 75], [126, 1, 76], [127, 1, 75], [128, 1, 76], [129, 1, 71], [130, 1, 74], [131, 1, 72],
    [132, 6, 69], // ← arrival 7 (final)
  ],
  bass: [
    [8, 3, 45], [11, 2, 52], [14, 3, 40], [17, 2, 52], [20, 3, 45],
    [32, 3, 45], [35, 2, 52], [38, 3, 40], [44, 4, 45],
    [52, 3, 48], [58, 3, 43], [64, 3, 45], [70, 4, 40],
    [83, 3, 45], [89, 3, 40], [95, 3, 45],
    [107, 3, 45], [113, 3, 40], [119, 4, 45], [132, 6, 33],
  ],
}

// Hungarian Rhapsody No. 2 — friska theme (Liszt), bouncy csárdás staccato.
const hungarian = {
  name: 'Hungarian Rhapsody',
  unit: 0.16, // eighth at a cheeky clip
  color: { core: '#fff0e0', glow: '#ef7d24', ember: '#e2670f' },
  hold: 1.3,
  notes: [
    // vamp
    [0, 1, 61], [2, 1, 61], [4, 1, 61], [6, 1, 61],
    // theme, twice
    [8, 1, 66], [10, 1, 66], [12, 1, 69], [14, 1, 66], [16, 1, 71], [18, 1, 69], [20, 1, 66], [22, 1, 64],
    [24, 1, 66], [26, 1, 66], [28, 1, 69], [30, 1, 66], [32, 2, 73], [35, 2, 71], // ← arrival 1
    [40, 1, 66], [42, 1, 66], [44, 1, 69], [46, 1, 66], [48, 1, 71], [50, 1, 69], [52, 1, 66], [54, 1, 64],
    [56, 1, 66], [58, 1, 64], [60, 1, 63], [62, 1, 64], [64, 3, 61], // ← arrival 2
    // answer phrase, higher
    [70, 1, 73], [72, 1, 73], [74, 1, 76], [76, 1, 73], [78, 1, 78], [80, 1, 76], [82, 1, 73], [84, 1, 71],
    [86, 1, 73], [88, 1, 73], [90, 1, 76], [92, 1, 73], [94, 2, 80], [97, 2, 78], // ← arrival 3
    [102, 1, 73], [104, 1, 76], [106, 1, 73], [108, 1, 71], [110, 1, 69], [112, 1, 68], [114, 1, 66], [116, 1, 64],
    [118, 3, 66], // ← arrival 4
    // chase run
    [124, 1, 61], [125, 1, 64], [126, 1, 66], [127, 1, 69], [128, 1, 71], [129, 1, 73], [130, 1, 76], [131, 1, 78],
    [132, 2, 80], [135, 1, 78], [136, 1, 76], [137, 1, 73], [138, 2, 71], // ← arrival 5
    [142, 1, 66], [144, 1, 66], [146, 1, 69], [148, 1, 66], [150, 1, 71], [152, 1, 69], [154, 1, 66], [156, 1, 64],
    [158, 4, 66], // ← arrival 6
    // big finish
    [164, 1, 61], [165, 1, 66], [166, 1, 69], [167, 1, 73], [168, 1, 78], [169, 1, 76], [170, 1, 73], [171, 1, 69],
    [172, 6, 73], // ← arrival 7 (final)
  ],
  bass: [
    [8, 1, 42], [12, 1, 49], [16, 1, 42], [20, 1, 49], [24, 1, 42], [28, 1, 49], [32, 2, 42],
    [40, 1, 42], [44, 1, 49], [48, 1, 42], [52, 1, 49], [56, 1, 42], [60, 1, 49], [64, 3, 42],
    [70, 1, 45], [74, 1, 52], [78, 1, 45], [82, 1, 52], [86, 1, 45], [90, 1, 52], [94, 2, 45],
    [102, 1, 42], [106, 1, 49], [110, 1, 42], [114, 1, 49], [118, 3, 42],
    [124, 2, 42], [128, 2, 45], [132, 2, 49], [138, 2, 42],
    [142, 1, 42], [146, 1, 49], [150, 1, 42], [154, 1, 49], [158, 4, 42],
    [164, 2, 42], [168, 2, 45], [172, 6, 42],
  ],
}

// Rondo alla Turca (Mozart K.331) — the sprint. Ice-blue and relentless.
const allaTurca = {
  name: 'Rondo alla Turca',
  unit: 0.13, // sixteenth, allegretto pushed
  color: { core: '#eef7ff', glow: '#3e8fdd', ember: '#2f79c4' },
  hold: 1.1,
  notes: [
    [0, 1, 71], [1, 1, 69], [2, 1, 68], [3, 1, 69],
    [4, 2, 72], [7, 1, 74], [8, 1, 72], [9, 1, 71], [10, 1, 72],
    [11, 2, 76], [14, 1, 77], [15, 1, 76], [16, 1, 75], [17, 1, 76],
    [18, 1, 83], [19, 1, 81], [20, 1, 80], [21, 1, 81], [22, 1, 83], [23, 1, 81], [24, 1, 80], [25, 1, 81],
    [26, 3, 84], // ← arrival 1
    [30, 1, 81], [31, 1, 84], [32, 2, 81], [34, 1, 79], [35, 2, 77], [37, 1, 79],
    [38, 2, 76], [40, 1, 74], [41, 2, 72], [43, 1, 74], [44, 3, 76], // ← arrival 2
    [48, 1, 71], [49, 1, 69], [50, 1, 68], [51, 1, 69],
    [52, 2, 72], [55, 1, 74], [56, 1, 72], [57, 1, 71], [58, 1, 72],
    [59, 3, 76], // ← arrival 3
    [63, 1, 74], [64, 1, 72], [65, 1, 71], [66, 1, 72], [67, 1, 74], [68, 1, 72], [69, 1, 71], [70, 1, 72],
    [71, 3, 69], // ← arrival 4
    // A-major march
    [75, 2, 81], [77, 2, 81], [79, 1, 81], [80, 1, 83], [81, 1, 81], [82, 1, 79],
    [83, 3, 78], // ← arrival 5
    [87, 2, 78], [89, 2, 78], [91, 1, 78], [92, 1, 79], [93, 1, 78], [94, 1, 76],
    [95, 3, 74], // ← arrival 6
    // final run up
    [99, 1, 69], [100, 1, 71], [101, 1, 72], [102, 1, 74], [103, 1, 76], [104, 1, 77], [105, 1, 79], [106, 1, 81],
    [107, 1, 83], [108, 1, 84], [109, 1, 86], [110, 1, 88],
    [111, 5, 93], // ← arrival 7 (final)
  ],
  bass: [
    [4, 2, 57], [11, 2, 52], [18, 2, 57], [26, 3, 57],
    [30, 2, 53], [38, 2, 52], [44, 3, 45],
    [52, 2, 57], [59, 3, 45], [71, 3, 57],
    [75, 2, 45], [83, 3, 50], [87, 2, 45], [95, 3, 50],
    [99, 2, 45], [107, 2, 52], [111, 5, 45],
  ],
}

// ── Extended arrangements ──────────────────────────────────────────────────
// The base arrangements are too short to visit 8 stops with page navigation
// and reading time, so each piece is lengthened with its own natural repeats
// (these works genuinely repeat their phrases). Cadence arrivals are picked
// by unit-time on the extended timeline — the long segments land on the
// three project-page stops, which need flight + reading + an image orbit.
const shift = (arr, by) => arr.map(([t, d, m]) => [t + by, d, m])
const between = (arr, a, b) => arr.filter(([t]) => t >= a && t <= b)
const at = (notes, times) => times.map((u) => notes.findIndex(([t]) => t === u)).filter((i) => i >= 0)

{
  const n = furElise.notes
  const b = furElise.bass
  furElise.notes = [...n, ...shift(between(n, 49, 74), 92), ...shift(between(n, 24, 48), 144), ...shift(between(n, 75, 123), 121)]
  furElise.bass = [...b, ...shift(between(b, 49, 74), 92), ...shift(between(b, 24, 48), 144), ...shift(between(b, 75, 123), 121)]
  furElise.arrivals = at(furElise.notes, [20, 58, 95, 132, 162, 188, 216, 240])
}
{
  const n = hungarian.notes
  const b = hungarian.bass
  hungarian.notes = [...n, ...shift(between(n, 70, 121), 110), ...shift(between(n, 164, 178), 70), ...shift(between(n, 40, 67), 212), ...shift(between(n, 124, 140), 158), ...shift(between(n, 8, 38), 292)]
  hungarian.bass = [...b, ...shift(between(b, 70, 121), 110), ...shift(between(b, 164, 178), 70), ...shift(between(b, 40, 67), 212), ...shift(between(b, 124, 140), 158), ...shift(between(b, 8, 38), 292)]
  hungarian.arrivals = at(hungarian.notes, [35, 64, 118, 172, 242, 276, 296, 327])
}
{
  const n = allaTurca.notes
  const b = allaTurca.bass
  allaTurca.notes = [...n, ...shift(n, 118), ...shift(n, 236)]
  allaTurca.bass = [...b, ...shift(b, 118), ...shift(b, 236)]
  allaTurca.arrivals = at(allaTurca.notes, [26, 59, 111, 162, 213, 262, 295, 331])
}

// ── Dark family — original synth riffs, pixel-art effects ─────────────────
// Same timeline format as the classical scores. style:'electro' switches the
// engine to synthesized lead/bass/drums; pixel flips the visuals from smooth
// glow to chunky low-res light on a dark stage.
const buildDark = ({ name, unit, color, tone, riffs, cads, roots, spans, hatOffset = 0 }) => {
  const notes = []
  const bass = []
  const drums = []
  const arrivalT = []
  let t = 0
  spans.forEach((S, p) => {
    const riff = riffs[p % riffs.length]
    for (let u = 0; u < S - 6; u++) {
      const m = riff[u % riff.length]
      if (m != null) notes.push([t + u, 1, m])
    }
    notes.push([t + S - 6, 5, cads[p % cads.length]])
    arrivalT.push(t + S - 6)
    const root = roots[p % roots.length]
    for (let u = 0; u < S; u += 2) bass.push([t + u, 2, root])
    for (let u = 0; u < S; u += 4) drums.push([t + u, 'kick'])
    for (let u = 4; u < S; u += 8) drums.push([t + u, 'snare'])
    for (let u = hatOffset; u < S; u += 2) drums.push([t + u, 'hat'])
    t += S
  })
  const score = { name, unit, color, tone, style: 'electro', pixel: true, hold: 1, notes, bass, drums }
  score.arrivals = at(notes, arrivalT)
  return score
}

const darkRock = buildDark({
  name: 'Ember Riff',
  unit: 0.2,
  color: { core: '#ffd9c9', glow: '#ff4d2e', ember: '#ff7a1a' },
  tone: { wave: 'sawtooth', cutoff: 950, detune: 10, gain: 0.3 },
  riffs: [
    [52, 52, 59, 52, 62, 59, 55, 52],
    [52, 55, 57, 59, 57, 55, 54, 52],
    [52, 55, 59, 62, 64, 62, 59, 55],
  ],
  cads: [52, 59, 64, 62, 59, 64, 57, 52],
  roots: [40, 43, 45, 40, 48, 45, 43, 40],
  spans: [22, 26, 42, 40, 36, 26, 26, 30],
})

const synthwave = buildDark({
  name: 'Midnight Drive',
  unit: 0.16,
  color: { core: '#ffe6fb', glow: '#ff3fd8', ember: '#26e0ff' },
  tone: { wave: 'sawtooth', cutoff: 1700, detune: 7, gain: 0.27 },
  riffs: [
    [57, 60, 64, 60, 69, 64, 60, 64],
    [53, 57, 60, 57, 65, 60, 57, 60],
    [48, 52, 55, 52, 60, 55, 52, 55],
    [55, 59, 62, 59, 67, 62, 59, 62],
  ],
  cads: [69, 65, 67, 71, 69, 72, 67, 69],
  roots: [45, 41, 36, 43],
  spans: [26, 30, 52, 50, 45, 32, 32, 36],
  hatOffset: 1,
})

const fastElectro = buildDark({
  name: 'Neon Rush',
  unit: 0.115,
  color: { core: '#eaffe9', glow: '#39ff7a', ember: '#25d9ff' },
  tone: { wave: 'square', cutoff: 2100, detune: 5, gain: 0.22 },
  riffs: [
    [48, 51, 55, 58, 60, 58, 55, 51],
    [51, 55, 58, 60, 63, 60, 58, 55],
    [46, 50, 53, 56, 58, 56, 53, 50],
  ],
  cads: [60, 63, 65, 67, 63, 67, 70, 72],
  roots: [36, 39, 41, 34],
  spans: [30, 36, 60, 58, 56, 40, 38, 44],
  hatOffset: 1,
})

export const SCORES = {
  romantic: furElise,
  playful: hungarian,
  virtuoso: allaTurca,
  darkrock: darkRock,
  synthwave,
  electro: fastElectro,
}

export const MOODS = [
  { key: 'romantic', title: 'Romantic', piece: 'Für Elise', blurb: 'Slow and golden — the page glows.' },
  { key: 'playful', title: 'Playful', piece: 'Hungarian Rhapsody', blurb: 'Bouncy embers and firework mischief.' },
  { key: 'virtuoso', title: 'Virtuoso', piece: 'Rondo alla Turca', blurb: 'Fast, ice-blue, hold on tight.' },
]

export const DARK_MOODS = [
  { key: 'darkrock', title: 'Dark Rock', piece: 'Ember Riff', blurb: 'Heavy, slow-burning neon.' },
  { key: 'synthwave', title: 'Synthwave', piece: 'Midnight Drive', blurb: 'A retro cruise between the two.' },
  { key: 'electro', title: 'Fast Electro', piece: 'Neon Rush', blurb: 'Relentless pixels, four on the floor.' },
]
