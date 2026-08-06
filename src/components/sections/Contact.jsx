import { TextEffect } from '../../motion/text-effect'
import { Magnetic } from '../../motion/magnetic'
import { TextShimmer } from '../../motion/text-shimmer'
import { identity, socials } from '../../data/content'
import { scrollTo } from '../../hooks/useSmoothScroll'

export function Contact() {
  const year = new Date().getFullYear()

  return (
    <>
      <section id="contact" className="section contact" data-section="contact">
        <div className="section__inner contact__inner">
          <span className="chip" data-reveal>
            Contact
          </span>

          <h2 className="contact__title h-display">
            <TextEffect as="span" per="word" preset="blur-slide" delay={0.1}>
              {"Let's build"}
            </TextEffect>{' '}
            <TextEffect
              as="span"
              per="word"
              preset="blur-slide"
              delay={0.45}
              className="text-grad"
            >
              something
            </TextEffect>
          </h2>

          <div
            className="contact__email-wrap"
            data-reveal
            style={{ '--reveal-delay': '0.15s' }}
          >
            <Magnetic intensity={0.3}>
              <a className="contact__email" href={`mailto:${identity.email}`}>
                <TextShimmer as="span" duration={3}>
                  {identity.email}
                </TextShimmer>
              </a>
            </Magnetic>
          </div>

          {identity.available && (
            <p
              className="contact__status"
              data-reveal
              style={{ '--reveal-delay': '0.25s' }}
            >
              <span className="contact__status-dot" aria-hidden="true" />
              Currently available for new projects
            </p>
          )}

          <ul className="contact__socials">
            {socials.map((social, i) => {
              const isMail = social.href.startsWith('mailto:')
              return (
                <li
                  key={social.label}
                  className="contact__social-item"
                  data-reveal
                  style={{ '--reveal-delay': `${0.2 + i * 0.08}s` }}
                >
                  <Magnetic intensity={0.3}>
                    <a
                      className="contact__social glass glass-sheen"
                      href={social.href}
                      {...(isMail
                        ? {}
                        : { target: '_blank', rel: 'noopener noreferrer' })}
                    >
                      <span className="contact__social-label">
                        {social.label}
                      </span>
                      <span className="contact__social-handle">
                        {social.handle}
                      </span>
                    </a>
                  </Magnetic>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <footer className="footer">
        <div className="footer__inner">
          <p className="footer__copy">
            © {year} {identity.name}
          </p>
          <p className="footer__credit">Design &amp; code by {identity.short}</p>
          <Magnetic intensity={0.3}>
            <button
              type="button"
              className="footer__top"
              onClick={() => scrollTo(document.getElementById('hero'))}
            >
              Back to top
              <span className="footer__top-arrow" aria-hidden="true">
                ↑
              </span>
            </button>
          </Magnetic>
        </div>
      </footer>
    </>
  )
}
