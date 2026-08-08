// ── Hero — full-viewport frosted-glass intro ─────────────────────────────
import { motion, useReducedMotion } from 'motion/react'
import { TextEffect } from '../../motion/text-effect'
import { InView } from '../../motion/in-view'
import { Magnetic } from '../../motion/magnetic'
import { AnimatedNumber } from '../../motion/animated-number'
import { identity, about } from '../../data/content'
import { scrollTo } from '../../hooks/useSmoothScroll'
import '../../styles/hero.css'

const stat = about.stats[0]

export function Hero() {
  const reduceMotion = useReducedMotion()

  // Slow, elegant y-axis drift for the glass ornaments (6–9s loops).
  const drift = (distance, duration, delay = 0) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, -distance, 0] },
          transition: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
        }

  return (
    <section id="hero" className="section hero" data-section="hero">
      <div className="section__inner hero__inner">
        <div className="hero__content">
          <div className="chip hero__chip" data-reveal>
            {identity.location}
            {identity.available && (
              <span className="hero__status">
                <span className="hero__status-dot" aria-hidden="true" />
                Available for work
              </span>
            )}
          </div>

          <h1 className="h-display hero__title">
            <TextEffect
              as="span"
              per="word"
              preset="blur-slide"
              delay={0.15}
              className="hero__line"
            >
              {identity.name}
            </TextEffect>
            <TextEffect
              as="span"
              per="word"
              preset="blur-slide"
              delay={0.45}
              className="hero__line text-grad"
            >
              {identity.role}
            </TextEffect>
          </h1>

          <InView delay={0.8}>
            <p className="hero__tagline">{identity.tagline}</p>
          </InView>

          <InView delay={1}>
            <div className="hero__ctas">
              {reduceMotion ? (
                <Magnetic intensity={0.35}>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => scrollTo(document.getElementById('work'))}
                  >
                    View work
                  </button>
                </Magnetic>
              ) : (
                <Magnetic intensity={0.35}>
                  <button
                    type="button"
                    className="btn btn--primary hero__tour-btn"
                    onClick={(e) =>
                      window.dispatchEvent(
                        new CustomEvent('magic-tour:open', { detail: { opener: e.currentTarget } })
                      )
                    }
                  >
                    <span className="hero__tour-sparks" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    ✨ Magic tour
                  </button>
                </Magnetic>
              )}
              <Magnetic intensity={0.35}>
                <a className="btn btn--ghost" href={`mailto:${identity.email}`}>
                  Get in touch
                </a>
              </Magnetic>
            </div>
          </InView>
        </div>

        {/* Decorative floating glass ornaments */}
        <div className="hero__ornaments" aria-hidden="true">
          <div
            className="hero__ornament hero__ornament--code"
            data-reveal
            style={{ '--reveal-delay': '0.7s' }}
          >
            <motion.div className="glass glass-sheen hero__card" {...drift(12, 8)}>
              <div className="hero__card-bar">
                <span className="hero__card-file">dev.js</span>
              </div>
              <pre className="hero__code">
                <code>
                  <span className="hero__code-kw">const</span>{' '}
                  <span className="hero__code-var">dev</span> = {'{'}
                  {'\n  name: '}
                  <span className="hero__code-str">'{identity.short}'</span>
                  {',\n  role: '}
                  <span className="hero__code-str">'{identity.role}'</span>
                  {',\n  open_to_work: '}
                  <span className="hero__code-bool">{String(identity.available)}</span>
                  {',\n'}
                  {'}'}
                </code>
              </pre>
            </motion.div>
          </div>

          <div
            className="hero__ornament hero__ornament--pill"
            data-reveal
            style={{ '--reveal-delay': '0.95s' }}
          >
            <motion.div className="glass glass--strong hero__pill" {...drift(9, 6.5, 1.2)}>
              <span className="hero__pill-value text-grad">
                <AnimatedNumber value={stat.value} suffix={stat.suffix} />
              </span>
              <span className="hero__pill-label">{stat.label}</span>
            </motion.div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="hero__scroll"
        onClick={() => scrollTo(document.getElementById('about'))}
        aria-label="Scroll to next section"
        data-reveal
        style={{ '--reveal-delay': '1.3s' }}
      >
        <span className="hero__scroll-line" aria-hidden="true" />
        <span className="hero__scroll-text">scroll</span>
      </button>
    </section>
  )
}
