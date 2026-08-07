// ── Single source of truth for all copy. Edit here, the whole site follows. ──
//
// Facts sourced from the projects' own repos (stacks from package.json, years
// from git history) and ilyesbrh.github.io. When editing, keep LinkedIn
// (/in/ilies-bourouh) and ilyesbrh.github.io consistent with this file.

export const identity = {
  name: 'Ilies Bourouh',
  short: 'Ilies',
  role: 'Fullstack Developer',
  tagline: 'I build fast, beautiful, interactive products for the web.',
  location: 'France · Remote',
  email: 'brhilyes@gmail.com',
  available: true,
  siteUrl: 'https://ilyesbrh.github.io/myPortfolio/',
}

export const socials = [
  { label: 'GitHub', href: 'https://github.com/ilyesbrh', handle: '@ilyesbrh' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/ilies-bourouh', handle: '/in/ilies-bourouh' },
  { label: 'Email', href: 'mailto:brhilyes@gmail.com', handle: 'say hello' },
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
    'Seven-plus years shipping production software across omnichannel retail, logistics, pharma and agri-tech. I care about the unglamorous parts — schema design, cache invalidation, error budgets — because they are what let the beautiful parts stay beautiful under load.',
    'Lately I have been obsessed with the browser as a rendering target: WebGL, GPGPU particle systems, and shader-driven interfaces that run at 60fps on a mid-range phone.',
  ],
  stats: [
    { value: 7, suffix: '+', label: 'Years shipping' },
    { value: 6, suffix: '', label: 'Companies' },
    { value: 55, suffix: '', label: 'Public repos' },
    { value: 8, suffix: '', label: 'Products built' },
  ],
}

// ── Projects ────────────────────────────────────────────────────────────────
// art.hueA/hueB (0–1) drive each project's gradient identity; speed drives
// the drift duration. metric is a short scope label, not an invented number.
// shots: entries with src render the real screenshot (public/shots/…);
// entries without src fall back to the procedural skeleton.
export const projects = [
  {
    index: '01',
    title: 'Ryze ATS',
    year: '2026',
    role: 'Fullstack Developer',
    blurb:
      'An applicant-tracking platform — live as Kafaa — that parses CVs into structured candidate data and renders client-branded documents. A modular DDD monolith — async job queues, Keycloak auth, contract-first APIs.',
    stack: ['React', 'FastAPI', 'PostgreSQL'],
    metric: 'Recruitment SaaS',
    href: 'https://kafaa.fr',
    art: { hueA: 0.74, hueB: 0.55, speed: 0.35 },
    shots: [
      { label: 'Candidates', src: './shots/ryze/candidates.webp' },
      { label: 'Extraction', src: './shots/ryze/detail.webp' },
      { label: 'Bulk parse', src: './shots/ryze/bulk-parse.webp' },
      { label: 'Templates', src: './shots/ryze/templates.webp' },
    ],
  },
  {
    index: '02',
    title: 'B2B Distribution',
    year: '2026',
    role: 'Fullstack Developer',
    blurb:
      'A distribution-management platform for North-African field sales — pre-sale route planning, delivery logistics, live GPS tracking of agents on the road, in French and Arabic.',
    stack: ['React', '.NET', 'PostgreSQL'],
    metric: 'Distribution platform',
    href: '#',
    art: { hueA: 0.52, hueB: 0.88, speed: 0.22 },
    shots: [
      { label: 'Delivery', src: './shots/b2b/delivery.webp' },
      { label: 'Tracking', src: './shots/b2b/tracking.webp' },
      { label: 'Planning', src: './shots/b2b/planning.webp' },
      { label: 'Mobile', src: './shots/b2b/mobile.webp' },
    ],
  },
  {
    index: '03',
    title: 'Camio',
    year: '2023–24',
    role: 'Fullstack Developer',
    blurb:
      'A goods-transport marketplace — shippers post a load and name their price, carriers take it there. Angular and NestJS with GraphQL, shipped to the web plus iOS and Android.',
    stack: ['Angular', 'GraphQL', 'NestJS'],
    metric: 'Logistics marketplace',
    href: 'https://camio.app/',
    art: { hueA: 0.99, hueB: 0.07, speed: 0.5 },
    shots: [
      { label: 'Website', src: './shots/camio/home.webp' },
      { label: 'Mobile', src: './shots/camio/mobile.webp' },
    ],
  },
  {
    index: '04',
    title: 'Atome Core',
    year: '2022',
    role: 'Fullstack Developer',
    blurb:
      "Groupe Hydrapharm's B2B app for pharmacists — track revenue and balance, browse the medicine catalogue, order online and follow orders in real time. Flutter on a C++ core.",
    stack: ['Flutter', 'Dart', 'C++'],
    metric: 'Pharma ordering app',
    href: 'https://play.google.com/store/apps/details?id=com.groupehydrapharm.atome_core',
    art: { hueA: 0.93, hueB: 0.68, speed: 0.6 },
    shots: [
      { label: 'Market', src: './shots/atome/market.webp', portrait: true },
      { label: 'Account', src: './shots/atome/account.webp', portrait: true },
      { label: 'Orders', src: './shots/atome/orders.webp', portrait: true },
    ],
  },
  {
    index: '05',
    title: 'Belote',
    year: '2026',
    role: 'Creator',
    blurb:
      'A mobile-first Belote & Coinche card game — solo against AI bots, private rooms with four-letter codes, or random matchmaking. Server-authoritative rules, reconnection that keeps your seat.',
    stack: ['React', 'Fastify', 'WebSockets'],
    metric: 'Realtime multiplayer',
    href: 'https://belote.3btechsolutions.com/',
    art: { hueA: 0.34, hueB: 0.12, speed: 0.4 },
    shots: [
      { label: 'Table', src: './shots/belote/table.webp', pos: 'center 65%' },
      { label: 'Lobby', src: './shots/belote/home.webp' },
    ],
  },
  {
    index: '06',
    title: 'Skikda Laboratory',
    year: '2021',
    role: 'Fullstack Developer',
    blurb:
      'A trilingual (FR · AR · EN) platform for a research laboratory — teams, publications and projects with an admin dashboard, S3-backed media and JWT auth.',
    stack: ['Node.js', 'Express', 'MongoDB'],
    metric: 'Research platform',
    href: '#',
    art: { hueA: 0.13, hueB: 0.55, speed: 0.28 },
    shots: [{ label: 'Landing', src: './shots/skikda/home.webp' }],
  },
  {
    index: '07',
    title: 'Protoro Studio',
    year: '2022',
    role: 'Design & Code',
    blurb:
      'A cinematic landing page for an Algerian VFX and animation studio — showreel navigation across VFX, 3D modelling, CGI and virtual reality.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    metric: 'Studio landing page',
    href: 'https://ilyesbrh.github.io/protoro/',
    art: { hueA: 0.03, hueB: 0.85, speed: 0.45 },
    shots: [{ label: 'Landing', src: './shots/protoro/home.webp' }],
  },
  {
    index: '08',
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
// Most recent first. Sourced from ilyesbrh.github.io — keep LinkedIn consistent.
export const experience = [
  {
    period: 'Sep 2024 — Present',
    company: 'Sephora',
    role: 'Node.js / BFF Developer',
    note: 'SODA platform — unified BFF APIs for iOS, Android and headless web. NestJS, GCP, Terraform.',
  },
  {
    period: 'Apr 2023 — Jul 2024',
    company: 'Camio',
    role: 'Fullstack Developer',
    note: 'Goods-transport marketplace — Angular and NestJS features with GraphQL and RxJS.',
  },
  {
    period: 'Nov 2021 — Apr 2023',
    company: 'Hydrapharm Group',
    role: 'Fullstack Developer',
    note: 'Dashboards and admin panels for pharmaceutical operations — Angular, NestJS, Nx monorepo.',
  },
  {
    period: 'Jan 2021 — Nov 2021',
    company: 'Light Services',
    role: 'Fullstack Developer',
    note: 'School website with CMS and event-registration portal — Angular, Tailwind CSS.',
  },
  {
    period: 'Jan 2018 — May 2022',
    company: 'Farmy.ai',
    role: 'Co-founder · Fullstack Developer',
    note: 'Agri-tech startup — crop analytics dashboards and computer-vision tooling. Angular, GraphQL, GCP, Python.',
  },
  {
    period: 'Jan 2017 — Oct 2017',
    company: 'Comfex',
    role: 'Junior .NET Developer',
    note: 'Enterprise software — .NET Core, C#, SQL Server.',
  },
]

// ── Education & certifications ──────────────────────────────────────────────
export const education = [
  {
    title: "Master's in Computer Science",
    org: 'Univ. Bordj Bou Arreridj',
    period: '2016 — 2018',
  },
]

export const certifications = [
  { title: 'NVIDIA Deep Learning Certificate', org: 'NVIDIA', period: 'Certificate' },
  { title: 'OMAC Hackathon — 1st Place', org: 'OMAC', period: 'Award' },
  { title: 'Citizens of Wallonia — AI Prize', org: 'Citizens of Wallonia', period: 'Award' },
]

export const craft = [
  {
    title: 'Frontend',
    items: ['Angular · RxJS', 'React', 'TypeScript', 'Tailwind CSS', 'GraphQL', 'Design systems'],
  },
  {
    title: 'Backend',
    items: ['NestJS · Node', '.NET Core', 'FastAPI', 'PostgreSQL', 'MongoDB', 'WebSockets'],
  },
  {
    title: 'Platform',
    items: ['GCP · AWS', 'Docker · K8s', 'Terraform', 'GitHub Actions', 'CI/CD pipelines', 'Observability'],
  },
]

export const process = [
  { k: '01', t: 'Understand', d: 'Constraints before code. What actually has to be true for this to work?' },
  { k: '02', t: 'Prototype', d: 'The ugliest version that proves the risky part. Fast, disposable, honest.' },
  { k: '03', t: 'Build', d: 'Typed, tested, observable. Boring infrastructure so the surface can be daring.' },
  { k: '04', t: 'Refine', d: 'Motion, micro-copy, empty states. The last 5% people actually remember.' },
]
