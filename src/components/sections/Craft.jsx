import { craft, process } from '../../data/content'
import { Reveal } from '../Reveal'

export function Craft() {
  return (
    <section id="craft" className="section section--craft" data-section="craft">
      <div className="shell">
        <Reveal className="label">
          <span>04 — Craft</span>
        </Reveal>

        <Reveal className="section__head" delay={80}>
          <h2>
            The stack, and
            <em> how I use it.</em>
          </h2>
        </Reveal>

        <div className="craft__grid">
          {craft.map((group, gi) => (
            <Reveal key={group.title} className="craft__col" delay={gi * 110}>
              <h3 className="craft__title">{group.title}</h3>
              <ul>
                {group.items.map((item, i) => (
                  <li key={item} style={{ '--i': i }}>
                    <span className="craft__dot" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <ol className="process">
          {process.map((step, i) => (
            <Reveal as="li" key={step.k} className="process__step" delay={i * 90}>
              <span className="process__k">{step.k}</span>
              <h4>{step.t}</h4>
              <p>{step.d}</p>
              <span className="process__rule" aria-hidden="true" />
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
