import { useEffect, useRef, useState } from 'react'
import { about, identity } from '../../data/content'
import { Reveal } from '../Reveal'

/** Counts up once, when the tile first enters the viewport. */
function Counter({ value, suffix }) {
  const ref = useRef(null)
  const [n, setN] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.unobserve(el)
        const start = performance.now()
        const dur = 1400
        const step = (t) => {
          const p = Math.min(1, (t - start) / dur)
          const eased = 1 - Math.pow(1 - p, 3)
          setN(Math.round(value * eased))
          if (p < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.5 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])

  return (
    <span ref={ref} className="stat__value">
      {n}
      {suffix}
    </span>
  )
}

export function About() {
  return (
    <section id="about" className="section section--about" data-section="about" aria-labelledby="about-heading">
      <div className="shell">
        <Reveal className="label">
          <span>02 — About</span>
        </Reveal>

        <Reveal className="about__lead" delay={80}>
          <h2 id="about-heading">{about.lead}</h2>
        </Reveal>

        <div className="about__grid">
          <div className="about__body">
            {about.body.map((p, i) => (
              <Reveal key={i} delay={120 + i * 90} className="about__para">
                <p>{p}</p>
              </Reveal>
            ))}

            <Reveal delay={340} className="about__meta">
              <dl>
                <div>
                  <dt>Based</dt>
                  <dd>{identity.location}</dd>
                </div>
                <div>
                  <dt>Focus</dt>
                  <dd>Product engineering · Realtime · WebGL</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd className="is-live">
                    <span className="pulse" aria-hidden="true" />
                    Taking new work
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <ul className="stats">
            {about.stats.map((s, i) => (
              <Reveal as="li" key={s.label} delay={i * 90} className="stat">
                <Counter value={s.value} suffix={s.suffix} />
                <span className="stat__label">{s.label}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
