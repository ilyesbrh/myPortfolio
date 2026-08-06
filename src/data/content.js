// ── Single source of truth for all copy. Edit here, the whole site follows. ──
//
// Anything marked TODO is a placeholder awaiting real details (dates, degree
// names, stacks) — fill them in and the site updates everywhere.

export const identity = {
  name: 'Ilies Bourouh',
  short: 'Ilies',
  role: 'Fullstack Developer',
  tagline: 'I build fast, beautiful, interactive products for the web.',
  location: 'Remote · Europe',
  email: 'ilies.bourouh.fullstack@gmail.com',
  available: true,
  siteUrl: 'https://ilyesbrh.github.io/myPortfolio/',
}

export const socials = [
  { label: 'GitHub', href: 'https://github.com/ilyesbrh', handle: '@ilyesbrh' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/ilies-bourouh', handle: '/in/ilies-bourouh' },
  { label: 'Email', href: 'mailto:ilies.bourouh.fullstack@gmail.com', handle: 'say hello' },
]

export const nav = [
  { id: 'hero', label: 'Index' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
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
    { value: 4, suffix: '', label: 'Companies' },
    { value: 55, suffix: '', label: 'Public repos' },
    { value: 5, suffix: '', label: 'Products built' },
  ],
}

// ── Projects ────────────────────────────────────────────────────────────────
// art.hueA/hueB (0–1) drive each project's gradient identity; speed drives
// the drift duration. metric is a short scope label, not an invented number.
export const projects = [
  {
    index: '01',
    title: 'Ryze ATS',
    year: '—', // TODO: year
    role: 'Fullstack Developer',
    blurb:
      'An applicant-tracking platform — pipelines, candidate scoring, and the workflows that take a role from opening to offer.', // TODO: sharpen with real scope/results
    stack: ['Angular', 'TypeScript', 'Node.js'], // TODO: confirm stack
    metric: 'Recruitment SaaS',
    href: '#', // TODO: live link or repo
    art: { hueA: 0.74, hueB: 0.55, speed: 0.35 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
  {
    index: '02',
    title: 'B2B Distribution',
    year: '—', // TODO: year
    role: 'Fullstack Developer',
    blurb:
      'A business-to-business distribution platform — catalogue, ordering and fulfilment flows built for daily volume.', // TODO: sharpen with real scope/results
    stack: ['Angular', 'TypeScript', 'PostgreSQL'], // TODO: confirm stack
    metric: 'Commerce platform',
    href: '#', // TODO: live link or repo
    art: { hueA: 0.52, hueB: 0.88, speed: 0.22 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
  {
    index: '03',
    title: 'Camio',
    year: '—', // TODO: year
    role: 'Fullstack Developer',
    blurb:
      'Product engineering at Camio — building and shipping the core web application end to end.', // TODO: sharpen with real scope/results
    stack: ['TypeScript', 'Node.js', 'React'], // TODO: confirm stack
    metric: 'Product engineering',
    href: '#', // TODO: live link
    art: { hueA: 0.09, hueB: 0.62, speed: 0.5 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
  {
    index: '04',
    title: 'Atom',
    year: '2022',
    role: 'Creator',
    blurb:
      'A cross-platform app built with Flutter on a C++ core — one codebase, native performance on every screen.',
    stack: ['Flutter', 'Dart', 'C++'],
    metric: 'Cross-platform app',
    href: 'https://github.com/ilyesbrh/atom',
    art: { hueA: 0.93, hueB: 0.68, speed: 0.6 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
  {
    index: '05',
    title: 'This Portfolio',
    year: '2026',
    role: 'Design & Code',
    blurb:
      'The site you are looking at — React and Vite, a hand-built glass design system, shared-layout morphs, and a canvas shimmer, all tuned to stay off the main thread.',
    stack: ['React', 'Vite', 'Motion', 'Lenis'],
    metric: 'You are here',
    href: 'https://github.com/ilyesbrh/myPortfolio',
    art: { hueA: 0.62, hueB: 0.74, speed: 0.3 },
    shots: [{ label: 'Dashboard' }, { label: 'Detail' }, { label: 'Mobile' }],
  },
]

// ── Experience ──────────────────────────────────────────────────────────────
// Most recent first. TODO: fill periods, exact titles and one-line notes.
export const experience = [
  {
    period: '—', // TODO: dates
    company: 'Sephora',
    role: 'Fullstack Developer', // TODO: confirm title
    note: 'Retail e-commerce platform work.', // TODO: real one-liner
  },
  {
    period: '—', // TODO: dates
    company: 'Camio',
    role: 'Fullstack Developer',
    note: 'Core product engineering, end to end.', // TODO: real one-liner
  },
  {
    period: '—', // TODO: dates
    company: 'Hydrapharm',
    role: 'Fullstack Developer', // TODO: confirm title
    note: 'Pharmaceutical distribution tooling.', // TODO: real one-liner
  },
  {
    period: '2019 — ', // TODO: dates (frontend repo dates to 2019)
    company: 'Farmy',
    role: 'Fullstack Developer', // TODO: confirm title
    note: 'Agriculture AI platform — Angular front end, Node services.',
  },
]

// ── Education & certifications ──────────────────────────────────────────────
// TODO: replace these placeholders with real degrees/certs.
export const education = [
  {
    title: 'Your degree — edit content.js',
    org: 'Institution name',
    period: 'Years',
  },
]

export const certifications = [
  {
    title: 'Your certification — edit content.js',
    org: 'Issuer',
    period: 'Year',
  },
]

export const craft = [
  {
    title: 'Frontend',
    items: ['React / Next.js', 'Angular', 'TypeScript', 'Three.js · R3F', 'GSAP · Motion', 'Design systems'],
  },
  {
    title: 'Backend',
    items: ['Node · NestJS', 'PostgreSQL', 'Redis · Queues', 'GraphQL · tRPC', 'Event sourcing', 'Clean architecture'],
  },
  {
    title: 'Platform',
    items: ['AWS · Cloudflare', 'Docker · K8s', 'CI/CD pipelines', 'Observability', 'Flutter · Dart', 'Performance budgets'],
  },
]

export const process = [
  { k: '01', t: 'Understand', d: 'Constraints before code. What actually has to be true for this to work?' },
  { k: '02', t: 'Prototype', d: 'The ugliest version that proves the risky part. Fast, disposable, honest.' },
  { k: '03', t: 'Build', d: 'Typed, tested, observable. Boring infrastructure so the surface can be daring.' },
  { k: '04', t: 'Refine', d: 'Motion, micro-copy, empty states. The last 5% people actually remember.' },
]
