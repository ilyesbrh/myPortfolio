import { Tilt } from '../../motion/tilt'
import { craft, process } from '../../data/content'

export function Craft() {
  return (
    <section id="craft" className="section craft" data-section="craft">
      <div className="section__inner">
        <header className="craft__head" data-reveal>
          <span className="chip">Craft</span>
          <h2 className="h-display craft__title">
            The stack I trust,{' '}
            <span className="text-grad">the process I follow.</span>
          </h2>
        </header>

        <div className="craft__columns">
          {craft.map((col, i) => (
            <Tilt key={col.title} rotationFactor={3} className="craft__tilt">
              <article
                className="glass glass-sheen craft__col"
                data-reveal
                style={{ '--reveal-delay': `${i * 0.12}s` }}
              >
                <h3 className="craft__col-title">{col.title}</h3>
                <ul className="craft__list">
                  {col.items.map((item) => (
                    <li key={item} className="craft__item">
                      <span className="craft__dot" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Tilt>
          ))}
        </div>

        <ol className="craft__process" aria-label="How I work">
          {process.map((step, i) => (
            <li
              key={step.k}
              className="craft__step"
              data-reveal
              style={{ '--reveal-delay': `${0.1 + i * 0.14}s` }}
            >
              <span className="craft__badge" aria-hidden="true">
                <span className="craft__badge-inner">{step.k}</span>
              </span>
              <div className="craft__step-body">
                <h4 className="craft__step-title">{step.t}</h4>
                <p className="craft__step-desc">{step.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
