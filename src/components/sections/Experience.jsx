import { experience, education, certifications } from '../../data/content'
import '../../styles/experience.css'

// Experience — a hairline timeline (the same editorial list language as the
// Work index), then education + certifications as one divided glass pane
// (the instrument-panel motif shared with About's stats and Craft's process).
export function Experience() {
  return (
    <section id="experience" className="section xp" data-section="experience">
      <div className="section__inner section__inner--wide">
        <header className="section__head xp__head">
          <p className="section__eyebrow" data-reveal>
            <span className="section__num">04</span> Experience
          </p>
          <h2 className="h-display xp__heading" data-reveal style={{ '--reveal-delay': '0.1s' }}>
            Where I&apos;ve <em className="text-alt">done the work.</em>
          </h2>
        </header>

        {/* ── Timeline ── */}
        <ol className="xp__list">
          {experience.map((job, i) => (
            <li
              key={job.company}
              className="xp__row"
              data-reveal
              style={{ '--reveal-delay': `${i * 0.08}s` }}
            >
              <span className="xp__period">{job.period}</span>
              <span className="xp__main">
                <span className="xp__company">{job.company}</span>
                <span className="xp__role">{job.role}</span>
              </span>
              <span className="xp__note">{job.note}</span>
            </li>
          ))}
        </ol>

        {/* ── Education + certifications — one divided pane ── */}
        <div className="glass xp__panel" data-reveal>
          <section className="xp__panel-col">
            <h3 className="xp__panel-title">Education</h3>
            <ul className="xp__panel-list">
              {education.map((item) => (
                <li key={item.title} className="xp__panel-item">
                  <span className="xp__panel-item-title">{item.title}</span>
                  <span className="xp__panel-item-meta">
                    {item.org} · {item.period}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="xp__panel-col">
            <h3 className="xp__panel-title">Certifications</h3>
            <ul className="xp__panel-list">
              {certifications.map((item) => (
                <li key={item.title} className="xp__panel-item">
                  <span className="xp__panel-item-title">{item.title}</span>
                  <span className="xp__panel-item-meta">
                    {item.org} · {item.period}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  )
}
