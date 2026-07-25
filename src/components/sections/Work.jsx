import { projects } from '../../data/content'
import { Reveal } from '../Reveal'
import { ProjectArt } from '../ProjectArt'
import { useStore } from '../../store/useStore'

export function Work() {
  const setCursor = useStore((s) => s.setCursor)

  return (
    <section id="work" className="section section--work" data-section="work">
      <div className="shell">
        <Reveal className="label">
          <span>03 — Selected work</span>
        </Reveal>

        <Reveal className="section__head" delay={80}>
          <h2>
            Four projects that
            <em> earned their complexity.</em>
          </h2>
        </Reveal>

        <ul className="projects">
          {projects.map((p, i) => (
            <Reveal as="li" key={p.title} className="project" delay={i * 60} amount={0.12}>
              <a
                className="project__link"
                href={p.href}
                onMouseEnter={() => setCursor('view')}
                onMouseLeave={() => setCursor('default')}
                aria-label={`${p.title} — ${p.role}, ${p.year}`}
              >
                <div className="project__art">
                  <ProjectArt art={p.art} index={p.index} label={`${p.title} artwork`} />
                </div>

                <div className="project__body">
                  <div className="project__top">
                    <span className="project__idx">{p.index}</span>
                    <span className="project__year">{p.year}</span>
                  </div>

                  <h3 className="project__title">{p.title}</h3>
                  <p className="project__role">{p.role}</p>
                  <p className="project__blurb">{p.blurb}</p>

                  <ul className="chips">
                    {p.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>

                  <div className="project__foot">
                    <span className="project__metric">{p.metric}</span>
                    <span className="project__cta">
                      Case study
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </div>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
