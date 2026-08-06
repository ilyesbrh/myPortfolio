import { craft, process } from '../../data/content'

export function Craft() {
  return (
    <section id="craft" className="section craft" data-section="craft">
      <div className="section__inner section__inner--wide">
        <header className="section__head craft__head">
          <p className="section__eyebrow" data-reveal>
            <span className="section__num">04</span> Craft
          </p>
          <h2 className="h-display craft__title" data-reveal style={{ '--reveal-delay': '0.1s' }}>
            The stack I trust, <em className="text-alt">the process I follow.</em>
          </h2>
        </header>

        {/* One pane, three columns, internal rules — rather than three
            separate tilting cards of identical weight. */}
        <div className="glass craft__panel" data-reveal>
          {craft.map((col) => (
            <section className="craft__col" key={col.title}>
              <h3 className="craft__col-title">{col.title}</h3>
              <ul className="craft__list">
                {col.items.map((item) => (
                  <li key={item} className="craft__item">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Process — one divided pane, the same instrument-panel structure
            as the About stat rail, so the two rails rhyme across the page.
            (Replaced a stepper of four floating columns with oversized ghost
            numerals — it read as a template widget.) */}
        <ol className="glass craft__process" aria-label="How I work" data-reveal>
          {process.map((step) => (
            <li key={step.k} className="craft__step">
              <h4 className="craft__step-title">
                <span className="craft__step-num" aria-hidden="true">
                  {step.k}
                </span>
                {step.t}
              </h4>
              <p className="craft__step-desc">{step.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
