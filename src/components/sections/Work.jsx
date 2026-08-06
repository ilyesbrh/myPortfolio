import { motion, useReducedMotion } from 'motion/react'
import { projects } from '../../data/content'
import { Tilt } from '../../motion/tilt'
import { Spotlight } from '../../motion/spotlight'

// art.hueA / art.hueB are 0–1 → muted airy pastels for the artwork pane.
const hsl = (hue, sat = 62, light = 75) => `hsl(${Math.round(hue * 360)}, ${sat}%, ${light}%)`

const artVars = (p) => ({
  '--art-a': hsl(p.art.hueA),
  '--art-b': hsl(p.art.hueB),
  '--art-drift': `${Math.round(16 / p.art.speed)}s`,
})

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

// One project carries the section as a full-width feature; the rest become a
// typographic index. Four equally-weighted cards in a row is what made this
// read as a template — a portfolio should argue that one thing matters most.
export function Work({ onOpenProject }) {
  const [featured, ...rest] = projects
  const reduced = useReducedMotion()

  return (
    <section id="work" className="section work" data-section="work">
      <div className="section__inner section__inner--wide">
        <header className="section__head work__head">
          <p className="section__eyebrow" data-reveal>
            <span className="section__num">03</span> Selected work
          </p>
          <h2 className="h-display work__heading" data-reveal style={{ '--reveal-delay': '0.1s' }}>
            Built end to end, <em className="text-alt">proven in production.</em>
          </h2>
        </header>

        {/* ── Feature ── */}
        <div className="work__feature-wrap" data-reveal>
          <Tilt rotationFactor={3} className="work__tilt">
            {/* Was an anchor to '#' — now opens the in-page "glass OS window"
                showcase instead of navigating. The art pane below shares a
                layoutId with the showcase's header art strip, so Motion
                morphs one into the other (FLIP) instead of a hard cut. */}
            <button
              type="button"
              className="glass glass-sheen work__feature"
              aria-label={`${featured.title} — ${featured.role}, ${featured.year}. View case study`}
              style={artVars(featured)}
              onClick={(e) => onOpenProject?.(featured, e.currentTarget)}
            >
              <Spotlight className="work__spotlight" size={340} />

              <motion.div
                className="work__art work__art--feature"
                layoutId={reduced ? undefined : `art-${featured.index}`}
                aria-hidden="true"
              >
                <span className="work__art-index">{featured.index}</span>
              </motion.div>

              <div className="work__content">
                <p className="work__meta">
                  <span className="work__meta-index">{featured.index}</span>
                  <span className="work__meta-line" />
                  <span className="work__meta-year">{featured.year}</span>
                </p>

                <h3 className="work__title">{featured.title}</h3>
                <p className="work__role">{featured.role}</p>
                <p className="work__blurb">{featured.blurb}</p>

                <ul className="work__stack">
                  {featured.stack.map((tech) => (
                    <li className="work__tag" key={tech}>
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="work__foot">
                  <span className="work__metric text-grad">{featured.metric}</span>
                  <span className="work__cta">
                    View case
                    <Arrow />
                  </span>
                </div>
              </div>
            </button>
          </Tilt>
        </div>

        {/* ── Index ── */}
        <ol className="work__index" aria-label="More projects">
          {rest.map((p, i) => (
            <li
              key={p.title}
              className="work__row-item"
              data-reveal
              style={{ '--reveal-delay': `${i * 0.08}s` }}
            >
              <button
                type="button"
                className="work__row"
                aria-label={`${p.title} — ${p.role}, ${p.year}. View case study`}
                style={artVars(p)}
                onClick={(e) => onOpenProject?.(p, e.currentTarget)}
              >
                <span className="work__row-num">{p.index}</span>

                {/* The morph anchor for rows without an art pane: a thin
                    gradient keyline that grows into the showcase's header
                    art strip. Reads as an index marker, not an app icon. */}
                <motion.span
                  className="work__row-key"
                  layoutId={reduced ? undefined : `art-${p.index}`}
                  aria-hidden="true"
                />

                <span className="work__row-main">
                  <span className="work__row-title">{p.title}</span>
                  <span className="work__row-role">
                    {p.role} · {p.year}
                  </span>
                </span>

                <span className="work__row-metric">{p.metric}</span>

                <span className="work__row-arrow" aria-hidden="true">
                  <Arrow size={16} />
                </span>

                {/* Collapsed second grid row (0fr) that expands on hover —
                    the row "blooms" into a card showing the project's art. */}
                <span className="work__row-art" aria-hidden="true">
                  <span className="work__row-art-pane">
                    <span className="work__row-art-num">{p.index}</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
