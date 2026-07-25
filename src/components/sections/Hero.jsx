import { identity } from '../../data/content'
import { Reveal, SplitLine } from '../Reveal'
import { scrollTo } from '../../hooks/useSmoothScroll'

const MARQUEE = [
  'React',
  'TypeScript',
  'Three.js',
  'GLSL',
  'Node',
  'Go',
  'PostgreSQL',
  'WebGL',
  'Edge',
  'Rust/WASM',
]

export function Hero() {
  return (
    <section id="hero" className="section section--hero" data-section="hero">
      <div className="hero">
        <Reveal className="hero__eyebrow" delay={200}>
          <span className="tag">
            <span className="pulse" aria-hidden="true" />
            {identity.location}
          </span>
        </Reveal>

        <h1 className="hero__title">
          <SplitLine text="Ilies" className="hero__line" delay={320} stagger={38} />
          <SplitLine text="Bourouh" className="hero__line hero__line--italic" delay={520} stagger={34} />
        </h1>

        <Reveal className="hero__sub" delay={900}>
          <p>{identity.tagline}</p>
        </Reveal>

        <Reveal className="hero__actions" delay={1050}>
          <button
            className="btn btn--primary"
            data-magnetic="0.3"
            onClick={() => scrollTo(document.getElementById('work'))}
          >
            <span>See the work</span>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 4v15m0 0-6-6m6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <a className="btn btn--ghost" href={`mailto:${identity.email}`} data-magnetic="0.25">
            Start a project
          </a>
        </Reveal>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span key={i} className="marquee__item">
              {item}
              <i />
            </span>
          ))}
        </div>
      </div>

      <div className="scroll-cue" aria-hidden="true">
        <span className="scroll-cue__line" />
        <span className="scroll-cue__text">Scroll</span>
      </div>
    </section>
  )
}
