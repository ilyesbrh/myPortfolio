import { InView } from '../../motion/in-view'
import { TextEffect } from '../../motion/text-effect'
import { Tilt } from '../../motion/tilt'
import { AnimatedNumber } from '../../motion/animated-number'
import { about } from '../../data/content'
import '../../styles/about.css'

export function About() {
  return (
    <section id="about" className="section about" data-section="about">
      <div className="section__inner">
        <div className="about__grid">
          <div className="about__intro">
            <span className="chip" data-reveal>
              About
            </span>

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
                <p
                  key={i}
                  data-reveal
                  style={{ '--reveal-delay': `${0.15 + i * 0.12}s` }}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <ul className="about__stats">
            {about.stats.map((stat, i) => (
              <li
                key={stat.label}
                className="about__stat-cell"
                data-reveal
                style={{ '--reveal-delay': `${0.1 + i * 0.1}s` }}
              >
                <Tilt rotationFactor={4} className="about__stat-tilt">
                  <div className="about__stat glass glass-sheen">
                    <span className="about__stat-num text-grad">
                      <AnimatedNumber value={stat.value} suffix={stat.suffix} />
                    </span>
                    <span className="about__stat-label">{stat.label}</span>
                  </div>
                </Tilt>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
