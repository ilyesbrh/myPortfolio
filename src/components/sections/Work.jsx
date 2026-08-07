import { projects } from '../../data/content'
import { Tilt } from '../../motion/tilt'
import { Spotlight } from '../../motion/spotlight'
import { artVars } from '../../utils/art'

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
            {/* Navigates to the project's dedicated page (#/project/slug);
                App records scroll position + this element for restore. */}
            <button
              type="button"
              className="glass glass-sheen work__feature"
              aria-label={`${featured.title} — ${featured.role}, ${featured.year}. View case study`}
              style={artVars(featured)}
              data-project-trigger={featured.slug}
              onClick={() => onOpenProject?.(featured)}
            >
              <Spotlight className="work__spotlight" size={340} />

              <div className="work__art work__art--feature" aria-hidden="true">
                <span className="work__art-index">{featured.index}</span>
              </div>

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
                data-project-trigger={p.slug}
                onClick={() => onOpenProject?.(p)}
              >
                <span className="work__row-num">{p.index}</span>

                {/* A thin gradient keyline in the project's two hues — the
                    identity motif the detail page picks up at room scale. */}
                <span className="work__row-key" aria-hidden="true" />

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
