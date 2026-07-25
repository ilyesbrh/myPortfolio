import { useState } from 'react'
import { identity, socials } from '../../data/content'
import { Reveal, SplitLine } from '../Reveal'
import { useStore } from '../../store/useStore'

export function Contact() {
  const setCursor = useStore((s) => s.setCursor)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(identity.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${identity.email}`
    }
  }

  return (
    <section id="contact" className="section section--contact" data-section="contact">
      <div className="shell">
        <Reveal className="label">
          <span>05 — Contact</span>
        </Reveal>

        <h2 className="contact__title">
          <SplitLine text="Let's build" stagger={30} />
          <SplitLine text="something real." className="contact__italic" delay={180} stagger={26} />
        </h2>

        <Reveal className="contact__actions" delay={220}>
          <a
            className="contact__mail"
            href={`mailto:${identity.email}`}
            onMouseEnter={() => setCursor('view')}
            onMouseLeave={() => setCursor('default')}
            data-magnetic="0.15"
          >
            {identity.email}
          </a>
          <button className="btn btn--ghost btn--sm" onClick={copy} aria-live="polite">
            {copied ? 'Copied' : 'Copy address'}
          </button>
        </Reveal>

        <Reveal className="contact__socials" delay={300}>
          <ul>
            {socials.map((s, i) => (
              <li key={s.label} style={{ '--i': i }}>
                <a href={s.href} target="_blank" rel="noreferrer noopener">
                  <span className="contact__social-label">{s.label}</span>
                  <span className="contact__social-handle">{s.handle}</span>
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M7 17 17 7m0 0h-8m8 0v8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <footer className="footer">
          <span>© {new Date().getFullYear()} {identity.name}</span>
          <span className="footer__note">
            Built with React Three Fiber, a GPGPU particle solver, and far too much care.
          </span>
        </footer>
      </div>
    </section>
  )
}
