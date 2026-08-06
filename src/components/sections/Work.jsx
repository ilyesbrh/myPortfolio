import { projects } from '../../data/content'
import { Tilt } from '../../motion/tilt'
import { Spotlight } from '../../motion/spotlight'

// art.hueA / art.hueB are 0–1 → muted airy pastels for the artwork pane.
const hsl = (hue, sat = 62, light = 75) => `hsl(${Math.round(hue * 360)}, ${sat}%, ${light}%)`

export function Work() {
  return (
    <section id="work" className="section work" data-section="work">
      <div className="section__inner">
        <header className="work__head">
          <span className="chip" data-reveal>
            Selected work
          </span>
          <h2 className="h-display work__heading" data-reveal style={{ '--reveal-delay': '0.12s' }}>
            Built end to end, <span className="text-grad">proven in production</span>.
          </h2>
        </header>

        <ul className="work__list">
          {projects.map((p, i) => (
            <li
              key={p.title}
              className="work__item"
              data-reveal
              style={{ '--reveal-delay': `${Math.min(i * 0.08, 0.24)}s` }}
            >
              <Tilt rotationFactor={4} className="work__tilt">
                <a
                  className={`glass glass-sheen work__card${i % 2 === 1 ? ' work__card--flip' : ''}`}
                  href={p.href}
                  aria-label={`${p.title} — ${p.role}, ${p.year}. View case study`}
                  style={{
                    '--art-a': hsl(p.art.hueA),
                    '--art-b': hsl(p.art.hueB),
                    '--art-drift': `${Math.round(16 / p.art.speed)}s`,
                  }}
                >
                  <Spotlight className="work__spotlight" size={300} />

                  <div className="work__art" aria-hidden="true">
                    <span className="work__art-index">{p.index}</span>
                  </div>

                  <div className="work__content">
                    <p className="work__meta">
                      <span className="work__meta-index">{p.index}</span>
                      <span className="work__meta-line" />
                      <span className="work__meta-year">{p.year}</span>
                    </p>

                    <h3 className="work__title">{p.title}</h3>
                    <p className="work__role">{p.role}</p>
                    <p className="work__blurb">{p.blurb}</p>

                    <ul className="work__stack">
                      {p.stack.map((tech) => (
                        <li className="work__tag" key={tech}>
                          {tech}
                        </li>
                      ))}
                    </ul>

                    <div className="work__foot">
                      <span className="work__metric text-grad">{p.metric}</span>
                      <span className="work__cta">
                        View case
                        <svg
                          viewBox="0 0 24 24"
                          width="15"
                          height="15"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </a>
              </Tilt>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
