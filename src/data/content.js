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
  lead: "I'm Ilies. I build web apps end to end — the backend, the frontend, and everything in between.",
  body: [
    "I've been doing this for over seven years, first in Algeria and now in France. Along the way I co-founded an agri-tech startup, built ordering tools for a pharmaceutical group, worked on a transport marketplace, and today I build the APIs behind Sephora's e-commerce apps in Paris.",
    "What I enjoy most is making things people actually use. I like keeping code simple, shipping often, and taking care of the small details that make an app feel right.",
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
    slug: 'ryze',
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
      { label: 'CV Generator', src: './shots/ryze/generator.webp' },
      { label: 'Extraction', src: './shots/ryze/detail.webp' },
      { label: 'Bulk parse', src: './shots/ryze/bulk-parse.webp' },
      { label: 'Templates', src: './shots/ryze/templates.webp' },
    ],
    details: {
      overview: [
        'Recruiters lose hours re-keying CVs into client-branded documents. Ryze — live as Kafaa — turns that into a pipeline: upload a CV, run a schema-driven extraction, review the structured profile, and generate a polished branded document.',
        'The backend is a modular monolith in FastAPI with eight bounded contexts (candidates, documents, jobs, identity, storage, parsing, templates, generation), enforced by import-linter so modules cannot reach across boundaries.',
      ],
      highlights: [
        'LLM-assisted CV parsing into versioned, schema-validated extractions — every run is kept',
        'Typst-based PDF generation with per-client branding templates',
        'Keycloak OIDC auth behind a backend-proxy pattern; three roles',
        'ARQ + Redis background jobs; contract-first APIs with generated DTOs',
      ],
      facts: [
        { k: 'Status', v: 'Live at kafaa.fr' },
        { k: 'Frontend', v: 'React 19 · Vite · TanStack Query · Tailwind 4' },
        { k: 'Backend', v: 'FastAPI · SQLAlchemy · PostgreSQL · Redis' },
        { k: 'Testing', v: 'Playwright E2E · isolated test DB' },
      ],
    },
  },
  {
    index: '02',
    slug: 'b2b',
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
    details: {
      overview: [
        'Cache-Vanne orchestrates the daily reality of B2B distribution in North Africa: pre-sale reps planning client visits, drivers running delivery routes, warehouses loading vehicles, and managers watching it all move on a live map.',
        'The platform is bilingual French/Arabic end to end, role-based, and built for field conditions — offline-tolerant mobile flows, GPS status per agent, and delivery receipts generated on the spot.',
      ],
      highlights: [
        'Weekly pre-sale planning grid with auto-generated daily routes',
        'Live delivery dashboard — per-driver progress, incomplete-delivery alerts, day totals in DZD',
        'Real-time GPS tracking of field agents on a Leaflet map via SignalR',
        'Vehicle loading (cache-vanne) planning with shipment queues and returns',
      ],
      facts: [
        { k: 'Frontend', v: 'React 19 · TailwindCSS 4 · React Query · Zustand' },
        { k: 'Backend', v: '.NET 10 · EF Core · PostgreSQL · Redis · Hangfire' },
        { k: 'Realtime', v: 'SignalR · Leaflet maps' },
        { k: 'Languages', v: 'French · Arabic (i18next)' },
      ],
    },
  },
  {
    index: '03',
    slug: 'camio',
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
    details: {
      overview: [
        'Camio is a goods-transport marketplace for Algeria: shippers post a load, name their price, and carriers with the right truck take the job — from a city van to a semi-trailer.',
        'I worked across the product as a fullstack developer: Angular features on the web app, NestJS services behind a GraphQL API, and the realtime flows (offers, matching, status updates) that make a two-sided marketplace feel alive.',
      ],
      highlights: [
        'Two-sided marketplace — shipper and carrier apps on one platform',
        'GraphQL API with RxJS-driven realtime updates',
        'Shipped to web, iOS and Android',
        'Truck-type catalogue matching loads to vehicle capacity',
      ],
      facts: [
        { k: 'Period', v: 'Apr 2023 — Jul 2024' },
        { k: 'Stack', v: 'Angular · RxJS · GraphQL · NestJS · Docker' },
        { k: 'Platforms', v: 'Web · iOS · Android' },
        { k: 'Live', v: 'camio.app' },
      ],
    },
  },
  {
    index: '04',
    slug: 'atome',
    title: 'Atome Core',
    year: '2022',
    role: 'Fullstack Developer',
    blurb:
      "Groupe Hydrapharm's B2B app for pharmacists — track revenue and balance, browse the medicine catalogue, order online and follow orders in real time. A Flutter mobile app backed by Angular admin tooling and .NET services.",
    stack: ['Flutter', 'Angular', '.NET'],
    metric: 'Pharma ordering app',
    href: 'https://play.google.com/store/apps/details?id=com.groupehydrapharm.atome_core',
    art: { hueA: 0.93, hueB: 0.68, speed: 0.6 },
    shots: [
      { label: 'Market', src: './shots/atome/market.webp', portrait: true },
      { label: 'Account', src: './shots/atome/account.webp', portrait: true },
      { label: 'Orders', src: './shots/atome/orders.webp', portrait: true },
    ],
    details: {
      overview: [
        'Atome Core is Groupe Hydrapharm’s ordering app for pharmacists: browse the medicine catalogue across subsidiaries, order online instead of waiting on hold, and track revenue, balance and order status in one place.',
        'Built with Flutter for iOS and Android on a shared core, during my time building pharmaceutical distribution tooling at Hydrapharm.',
      ],
      highlights: [
        'Full medicine catalogue with availability, pricing and expiry dates',
        'Account dashboard — revenue, balance, orders in progress',
        'Real-time notifications and a claims (réclamation) flow',
        'One-tap contact with the assigned sales rep',
      ],
      facts: [
        { k: 'Client', v: 'Groupe Hydrapharm' },
        { k: 'Stack', v: 'Flutter · Angular · .NET' },
        { k: 'Platforms', v: 'Android · iOS' },
        { k: 'Store', v: 'Google Play' },
      ],
    },
  },
  {
    index: '05',
    slug: 'belote',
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
    details: {
      overview: [
        'A Belote & Coinche card game built mobile-first: play solo against three AI bots, open a private room with a four-letter code, or let matchmaking seat you with strangers.',
        'The server owns the rules — clients can never play an illegal card — and a player token preserves your seat through refreshes and dropped connections. The codebase is a layered monorepo: a pure rules engine, session orchestration, protocol validators, a WebSocket server, and a React PWA on top.',
      ],
      highlights: [
        'Server-authoritative gameplay over WebSockets',
        'Three AI bots with genuine bidding and play strategy',
        'Reconnection that restores your exact seat and hand',
        'Tunisian Belote and Coinché rule sets',
      ],
      facts: [
        { k: 'Status', v: 'Live at belote.3btechsolutions.com' },
        { k: 'Client', v: 'React 19 · Vite · Radix UI · PWA' },
        { k: 'Server', v: 'Node · Fastify · ws' },
        { k: 'Testing', v: 'Vitest · Testing Library' },
      ],
    },
  },
  {
    index: '06',
    slug: 'skikda',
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
    details: {
      overview: [
        'A showcase and management platform for a research laboratory in Skikda: research teams, publications and members presented publicly, managed from an admin dashboard.',
        'The whole site speaks three languages — French, Arabic and English — via translation-aware schemas, with media hosted on S3 and JWT-secured admin access.',
      ],
      highlights: [
        'Trilingual content model (mongoose-intl) — FR · AR · EN',
        'Teams, publications and researcher profiles with citation metrics',
        'Admin dashboard with JWT auth and role separation',
        'S3-backed image hosting and contact/newsletter flows',
      ],
      facts: [
        { k: 'Stack', v: 'Node.js · Express · EJS · MongoDB' },
        { k: 'Auth', v: 'Passport · JWT · bcrypt' },
        { k: 'Media', v: 'AWS S3' },
      ],
    },
  },
  {
    index: '07',
    slug: 'protoro',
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
    details: {
      overview: [
        'A cinematic one-page site for Protoro, an Algerian VFX and animation studio — dark, showreel-led, with the studio’s disciplines (VFX, 3D modelling, CGI, virtual reality) as the navigation itself.',
      ],
      highlights: [
        'Showreel-first hero with discipline-based navigation',
        'Hand-written HTML/CSS/JS — no framework',
        'Scroll-driven reveals tuned to the studio’s footage',
      ],
      facts: [
        { k: 'Stack', v: 'HTML · CSS · JavaScript' },
        { k: 'Live', v: 'ilyesbrh.github.io/protoro' },
      ],
    },
  },
  {
    index: '08',
    slug: 'portfolio',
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
    details: {
      overview: [
        'This site is its own case study: a hand-built glass design system over a drifting gradient field, shared-layout morphs between views, and a canvas shimmer — all tuned to stay off the main thread.',
        'No UI framework, no CSS library: React, Motion for choreography, Lenis for scroll, and hand-written CSS with a token system.',
      ],
      highlights: [
        'Hand-rolled glass design system with a strict backdrop-filter budget',
        'Shared-layout FLIP morphs between index and detail views',
        'GPU-only ambient animation — transform and opacity, nothing else',
        'Reduced-motion, keyboard and focus support throughout',
      ],
      facts: [
        { k: 'Stack', v: 'React 19 · Vite · Motion · Lenis' },
        { k: 'CSS', v: 'Hand-written, token-driven' },
        { k: 'Source', v: 'github.com/ilyesbrh/myPortfolio' },
      ],
    },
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
