import { InView } from '../../motion/in-view'
import { TextEffect } from '../../motion/text-effect'
import { AnimatedNumber } from '../../motion/animated-number'
import { about, identity } from '../../data/content'
import '../../styles/about.css'

export function About() {
  return (
    <section id="about" className="section about" data-section="about">
      <div className="section__inner section__inner--wide">
        <header className="section__head about__head">
          <p className="section__eyebrow" data-reveal>
            <span className="section__num">02</span> About
          </p>
        </header>

        {/* Asymmetric: the lead runs wide, the body sits in a narrow measure
            offset to the right. Two columns of equal weight is the layout
            that made this band interchangeable with the others. */}
        <div className="about__grid">
          <InView delay={0.1}>
            <TextEffect
              as="h2"
              per="word"
              preset="blur"
              className="about__lead h-display"
            >
              {about.lead}
            </TextEffect>
          </InView>

          <div className="about__body">
            {about.body.map((paragraph, i) => (
              <p key={i} data-reveal style={{ '--reveal-delay': `${0.15 + i * 0.12}s` }}>
                {paragraph}
              </p>
            ))}
            <p className="about__loc" data-reveal style={{ '--reveal-delay': '0.4s' }}>
              {identity.location}
            </p>
          </div>
        </div>

        {/* One pane of glass split by hairlines — not four separate cards. */}
        <dl className="glass glass--coarse about__rail" data-reveal>
          {about.stats.map((stat) => (
            <div className="about__cell" key={stat.label}>
              <dt className="about__cell-label">{stat.label}</dt>
              <dd className="about__cell-num">
                <AnimatedNumber value={stat.value} suffix={stat.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
