// ── Single source of truth for all copy. Edit here, the whole site follows. ──

export const identity = {
  name: 'Ilies Bourouh',
  short: 'Ilies',
  role: 'Fullstack Developer',
  tagline: 'I build fast, beautiful, interactive products for the web.',
  location: 'Remote · Europe',
  email: 'ilies.bourouh.fullstack@gmail.com',
  available: true,
}

export const socials = [
  { label: 'GitHub', href: 'https://github.com/', handle: '@ilies' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/', handle: '/in/ilies' },
  { label: 'X', href: 'https://x.com/', handle: '@ilies' },
  { label: 'Email', href: `mailto:ilies.bourouh.fullstack@gmail.com`, handle: 'say hello' },
]

export const nav = [
  { id: 'hero', label: 'Index' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'craft', label: 'Craft' },
  { id: 'contact', label: 'Contact' },
]

export const about = {
  lead: 'I design and engineer the whole thing — the database, the API, the interface, and the split-second of motion that makes it feel alive.',
  body: [
    'Six years shipping production software across startups and agencies. I care about the unglamorous parts — schema design, cache invalidation, error budgets — because they are what let the beautiful parts stay beautiful under load.',
    'Lately I have been obsessed with the browser as a rendering target: WebGL, GPGPU particle systems, and shader-driven interfaces that run at 60fps on a mid-range phone.',
  ],
  stats: [
    { value: 6, suffix: '+', label: 'Years shipping' },
    { value: 40, suffix: '+', label: 'Projects delivered' },
    { value: 12, suffix: '', label: 'Open-source repos' },
    { value: 99, suffix: '%', label: 'Lighthouse median' },
  ],
}

export const projects = [
  {
    index: '01',
    title: 'Aurora Commerce',
    year: '2025',
    role: 'Lead Fullstack',
    blurb:
      'A headless commerce platform serving 2M requests a day. Edge-rendered storefront, event-sourced inventory, sub-100ms cart mutations worldwide.',
    stack: ['Next.js', 'PostgreSQL', 'Redis', 'Stripe', 'Cloudflare Workers'],
    metric: '2M req/day',
    href: '#',
    // Procedural artwork parameters — drives the WebGL card shader.
    art: { hueA: 0.74, hueB: 0.55, warp: 1.25, speed: 0.35, grain: 0.5 },
    // No real screenshots yet — the showcase renders these procedurally.
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
  {
    index: '02',
    title: 'Helix Studio',
    year: '2024',
    role: 'Creative Engineer',
    blurb:
      'A browser-native 3D configurator for a furniture maker. Real-time PBR, GPU-instanced variants, and a shareable permalink for every configuration.',
    stack: ['Three.js', 'React', 'WebGL2', 'Draco', 'Vercel'],
    metric: '+38% conversion',
    href: '#',
    art: { hueA: 0.52, hueB: 0.88, warp: 1.9, speed: 0.22, grain: 0.35 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
  {
    index: '03',
    title: 'Meridian Analytics',
    year: '2024',
    role: 'Fullstack',
    blurb:
      'Realtime observability for distributed systems. Streaming ingest at 400k events/s, columnar storage, and a canvas-rendered timeline that never drops a frame.',
    stack: ['Go', 'ClickHouse', 'WebSockets', 'PixiJS', 'Kubernetes'],
    metric: '400k events/s',
    href: '#',
    art: { hueA: 0.09, hueB: 0.62, warp: 0.85, speed: 0.5, grain: 0.6 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
  {
    index: '04',
    title: 'Cadence',
    year: '2023',
    role: 'Founding Engineer',
    blurb:
      'Collaborative music sequencing in the browser. CRDT-backed multiplayer, WebAudio scheduling accurate to the sample, offline-first sync.',
    stack: ['TypeScript', 'WebAudio', 'CRDT', 'Rust/WASM', 'Supabase'],
    metric: '<5ms jitter',
    href: '#',
    art: { hueA: 0.93, hueB: 0.68, warp: 2.4, speed: 0.6, grain: 0.28 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
]

export const craft = [
  {
    title: 'Frontend',
    items: ['React / Next.js', 'TypeScript', 'Three.js · R3F', 'GLSL shaders', 'GSAP · Motion', 'Design systems'],
  },
  {
    title: 'Backend',
    items: ['Node · Bun', 'Go', 'PostgreSQL', 'Redis · Queues', 'GraphQL · tRPC', 'Event sourcing'],
  },
  {
    title: 'Platform',
    items: ['AWS · Cloudflare', 'Docker · K8s', 'CI/CD pipelines', 'Observability', 'Edge runtimes', 'Performance budgets'],
  },
]

export const process = [
  { k: '01', t: 'Understand', d: 'Constraints before code. What actually has to be true for this to work?' },
  { k: '02', t: 'Prototype', d: 'The ugliest version that proves the risky part. Fast, disposable, honest.' },
  { k: '03', t: 'Build', d: 'Typed, tested, observable. Boring infrastructure so the surface can be daring.' },
  { k: '04', t: 'Refine', d: 'Motion, micro-copy, empty states. The last 5% people actually remember.' },
]
