// ── Project detail page — "Weather Room" ───────────────────────────────────
// Each project's two-hue identity (art.hueA/hueB) becomes the climate of the
// whole viewport: a full-bleed muted radial field fades in first, then the
// content settles into it as a constellation of floating surfaces. Exactly
// three backdrop-filter surfaces live here (hero panel, back pill, metric
// pill) — screenshots and the annotation card are the zero-blur white-fill
// recipe so the harbor of bobbing slabs costs transform-only compositing.

import { useEffect, useRef } from 'react'
import { projects } from '../../data/content'
import { artVars, MUTED_ART } from '../../utils/art'
import '../../styles/project-page.css'

const Arrow = ({ size = 15 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
  >
    <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/* Fake-browser chrome, carried over from the old showcase so screenshots keep
   their established frame language. Portrait shots get a phone frame instead. */
function BrowserFrame({ project, shot, children }) {
  return (
    <span className="pp-slab__browser">
      <span className="pp-slab__bar" aria-hidden="true">
        <span className="pp-slab__dot" />
        <span className="pp-slab__dot" />
        <span className="pp-slab__dot" />
        <span className="pp-slab__url">
          {project.slug}.app/{shot.label.toLowerCase().replace(/\s+/g, '-')}
        </span>
      </span>
      <span className="pp-slab__viewport">{children}</span>
    </span>
  )
}

/* Procedural skeleton for projects with no real screenshot (the portfolio
   itself) — same art-radial + skeleton-line language as the old panel. */
function SkeletonShot() {
  return (
    <span className="pp-slab__skel" aria-hidden="true">
      <span className="pp-slab__skel-bar" />
      <span className="pp-slab__skel-lines">
        {['88%', '64%', '92%', '70%'].map((w, i) => (
          <span key={i} style={{ width: w }} />
        ))}
      </span>
    </span>
  )
}

function GallerySlab({ project, shot, i }) {
  const portrait = shot.portrait || shot.label === 'Mobile'
  const fig = String(i + 1).padStart(2, '0')
  // Incommensurate fleet: no two adjacent slabs share amplitude, period or
  // phase, so the harbor never reads as a synchronized grid.
  const floatVars = {
    '--amp': `${-(8 + (i % 3) * 3) - (portrait ? 3 : 0)}px`,
    '--dur': `${7 + (i % 4) * 0.7}s`,
    '--i': i,
    '--tilt': `${[1.2, -1.4, 0.8, -1][i % 4]}deg`,
  }

  return (
    <figure
      className={`pp-slab${portrait ? ' pp-slab--portrait' : ''}`}
      style={floatVars}
      data-reveal
    >
      <span className="pp-slab__float">
        <span className="pp-slab__pane">
          {portrait ? (
            <span className="pp-slab__phone">
              {shot.src ? (
                <img src={shot.src} alt={`${project.title} — ${shot.label}`} loading="lazy" decoding="async" />
              ) : (
                <SkeletonShot />
              )}
            </span>
          ) : (
            <BrowserFrame project={project} shot={shot}>
              {shot.src ? (
                <img
                  src={shot.src}
                  alt={`${project.title} — ${shot.label}`}
                  loading="lazy"
                  decoding="async"
                  style={shot.pos ? { objectPosition: shot.pos } : undefined}
                />
              ) : (
                <SkeletonShot />
              )}
            </BrowserFrame>
          )}
        </span>
      </span>
      <figcaption className="pp-slab__caption">
        fig. {fig} — {shot.label}
      </figcaption>
    </figure>
  )
}

export function ProjectPage({ project, onBack }) {
  const titleRef = useRef(null)
  const details = project.details ?? {}
  const facts = [
    { k: 'Role', v: project.role },
    { k: 'Year', v: project.year },
    ...(details.facts ?? []),
  ]
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  const hasLive = project.href && project.href !== '#'

  useEffect(() => {
    const prevTitle = document.title
    document.title = `${project.title} — Ilies Bourouh`
    // Announce the new page to assistive tech without painting a focus ring
    // on a control nobody clicked.
    titleRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      // The nav sheet also closes on Escape — one keypress must not both
      // close the sheet and leave the page.
      if (e.key === 'Escape' && !document.getElementById('nav-sheet')?.classList.contains('is-open')) {
        onBack()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.title = prevTitle
      document.removeEventListener('keydown', onKey)
    }
  }, [project.index]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="pp" key={project.index}>
      {/* ── Weather — the project's climate, behind everything ── */}
      <div className="pp-weather" style={artVars(project, MUTED_ART)} aria-hidden="true">
        <div className="pp-weather__field" />
      </div>

      {/* ── Arrival ── */}
      <section className="section pp-hero">
        <div className="section__inner section__inner--wide pp-hero__inner">
          <button
            type="button"
            className="glass glass--coarse pp-back"
            onClick={onBack}
            aria-label={`Back to index — case ${project.title}`}
            data-reveal
          >
            <span className="pp-back__arrow" aria-hidden="true">←</span>
            case/{project.slug}.md
          </button>

          <span className="pp-hero__numeral" aria-hidden="true" data-reveal>
            {project.index}
          </span>

          <div
            className="glass glass--strong glass-sheen pp-hero__panel"
            data-reveal
            style={{ '--reveal-delay': '0.12s' }}
          >
            <p className="section__eyebrow pp-hero__eyebrow">
              <span className="section__num">{project.index}</span> {project.metric}
            </p>
            <h1 className="h-display pp-hero__title" ref={titleRef} tabIndex={-1}>
              {project.title}
            </h1>
            <p className="pp-hero__meta">
              {project.year} · {project.role}
            </p>
            <p className="pp-hero__blurb">{project.blurb}</p>
            <div className="pp-hero__ctas">
              {hasLive && (
                <a className="btn btn--primary" href={project.href} target="_blank" rel="noreferrer">
                  Visit live
                  <Arrow />
                </a>
              )}
            </div>
          </div>

          <div className="pp-hero__ornament" aria-hidden="true" data-reveal style={{ '--reveal-delay': '0.28s' }}>
            <div className="glass glass--strong pp-hero__pill">
              <span className="pp-hero__pill-value text-grad">{project.metric}</span>
              <span className="pp-hero__pill-label">
                {project.stack.join(' · ')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Facts rail ── */}
      <section className="section pp-facts" data-reveal style={{ '--reveal-delay': '0.4s' }}>
        <div className="section__inner">
          <hr className="rule" />
          <dl className="pp-facts__grid">
            {facts.map((f) => (
              <div className="pp-facts__cell" key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <hr className="rule" />
        </div>
      </section>

      {/* ── Overview ── */}
      {details.overview?.length > 0 && (
        <section className="section pp-overview">
          <div className="section__inner pp-overview__inner">
            <header className="section__head" data-reveal>
              <p className="section__eyebrow">
                <span className="section__num">01</span> Overview
              </p>
            </header>
            <div className="pp-overview__prose">
              <p className="pp-overview__lead" data-reveal>
                {details.overview[0]}
              </p>
              {details.overview.slice(1).map((para, i) => (
                <p key={i} data-reveal style={{ '--reveal-delay': `${0.08 + i * 0.08}s` }}>
                  {para}
                </p>
              ))}
            </div>

            {/* Floating annotation card — hero code-card language, zero blur */}
            <aside className="pp-overview__note" aria-hidden="true" data-reveal>
              <div className="pp-overview__note-card">
                <span className="pp-note__file">deps.lock</span>
                <pre className="pp-note__code">
                  <code>
                    {project.stack.map((tech, i) => (
                      <span key={tech}>
                        <span className="pp-note__kw">use</span>{' '}
                        <span className="pp-note__str">'{tech}'</span>
                        {i < project.stack.length - 1 ? '\n' : ''}
                      </span>
                    ))}
                  </code>
                </pre>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* ── Highlights ── */}
      {details.highlights?.length > 0 && (
        <section className="section pp-highlights">
          <div className="section__inner">
            <header className="section__head" data-reveal>
              <p className="section__eyebrow">
                <span className="section__num">02</span> Highlights
              </p>
            </header>
            <ol className="pp-highlights__list">
              {details.highlights.map((h, i) => (
                <li
                  className="pp-highlights__row"
                  key={i}
                  data-reveal
                  style={{ '--reveal-delay': `${i * 0.08}s`, ...artVars(project, MUTED_ART) }}
                >
                  <span className="pp-highlights__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="pp-highlights__key" aria-hidden="true" />
                  <span className="pp-highlights__text">{h}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ── Gallery — the harbor ── */}
      {project.shots?.length > 0 && (
        <section className="section pp-gallery">
          <div className="section__inner section__inner--wide">
            <header className="section__head" data-reveal>
              <p className="section__eyebrow">
                <span className="section__num">03</span> Screens — {project.slug}.app
              </p>
            </header>
            <div className="pp-gallery__harbor" style={artVars(project, MUTED_ART)}>
              {project.shots.map((shot, i) => (
                <GallerySlab key={shot.label} project={project} shot={shot} i={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Next project ── */}
      <section className="section pp-next">
        <div className="section__inner">
          <hr className="rule" />
          <p className="section__eyebrow pp-next__eyebrow" data-reveal>
            Next — {next.index}
          </p>
          <a
            className="pp-next__link"
            href={`#/project/${next.slug}`}
            data-reveal
            style={artVars(next, MUTED_ART)}
          >
            <span className="pp-next__key" aria-hidden="true" />
            <span className="h-display pp-next__title">{next.title}</span>
            <span className="pp-next__arrow" aria-hidden="true">
              <Arrow size={22} />
            </span>
          </a>
        </div>
      </section>
    </div>
  )
}
