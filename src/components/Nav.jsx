import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { identity, nav } from '../data/content'
import { scrollTo } from '../hooks/useSmoothScroll'
import { Magnetic } from '../motion/magnetic'
import '../styles/nav.css'

export function Nav({ onHome = true }) {
  const [active, setActive] = useState(nav[0]?.id ?? 'hero')
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const reduceMotion = useReducedMotion()

  /* Track which [data-section] is crossing the middle of the viewport. */
  useEffect(() => {
    if (!onHome) return
    const sections = Array.from(document.querySelectorAll('[data-section]'))
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.dataset.section)
        }
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 },
    )
    sections.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [onHome])

  /* While the mobile sheet is open: close on Escape, lock page scroll. */
  useEffect(() => {
    if (!open) return
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prevOverflow
    }
  }, [open])

  /* Growing past the mobile breakpoint discards the sheet. */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 720px)')
    const onChange = (event) => {
      if (event.matches) setOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const goTo = (id) => (event) => {
    event.preventDefault()
    setOpen(false)
    if (onHome) {
      scrollTo(document.getElementById(id))
    } else {
      // On a project page the section doesn't exist yet: stash the target and
      // route home — App scrolls to it once the home DOM mounts.
      sessionStorage.setItem('pending-section', id)
      window.location.hash = ''
    }
  }

  const toggleTheme = () => {
    setDark((d) => {
      const next = !d
      document.documentElement.classList.toggle('dark', next)
      try {
        localStorage.setItem('theme', next ? 'dark' : 'light')
      } catch {}
      return next
    })
  }

  const themeButton = (
    <button
      type="button"
      className="nav__theme"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
    >
      {dark ? '\u2600\uFE0E' : '\u263E'}
    </button>
  )

  const mailto = `mailto:${identity.email}`

  const statusBadge = (
    <span className="nav__status">
      <span className="nav__status-dot" aria-hidden="true" />
      Available
    </span>
  )

  return (
    <>
      <motion.header
        className="nav"
        initial={reduceMotion ? false : { y: -36, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="nav__pill glass glass--strong">
          <a className="nav__brand" href="#hero" onClick={goTo('hero')}>
            {identity.short}
          </a>

          <nav className="nav__links" aria-label="Primary">
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav__link${active === item.id ? ' is-active' : ''}`}
                aria-current={active === item.id ? 'true' : undefined}
                onClick={goTo(item.id)}
              >
                {item.label}
                {active === item.id && (
                  <motion.span
                    className="nav__underline"
                    layoutId="nav-underline"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 340, damping: 32 }
                    }
                  />
                )}
              </a>
            ))}
          </nav>

          <div className="nav__actions">
            {themeButton}
            {identity.available && statusBadge}
            <Magnetic intensity={0.35}>
              <a className="btn btn--primary nav__cta" href={mailto}>
                Let&apos;s talk
              </a>
            </Magnetic>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className={`nav__toggle${open ? ' is-open' : ''}`}
            aria-expanded={open}
            aria-controls="nav-sheet"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <span className="nav__toggle-line" aria-hidden="true" />
            <span className="nav__toggle-line" aria-hidden="true" />
          </button>
        </div>
      </motion.header>

      <div id="nav-sheet" className={`nav__sheet${open ? ' is-open' : ''}`} inert={!open}>
        <nav className="nav__sheet-links" aria-label="Menu">
          {nav.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav__sheet-link${active === item.id ? ' is-active' : ''}`}
              style={{ '--i': i }}
              aria-current={active === item.id ? 'true' : undefined}
              onClick={goTo(item.id)}
            >
              <span className="nav__sheet-num" aria-hidden="true">
                0{i + 1}
              </span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav__sheet-footer">
          {themeButton}
          {identity.available && statusBadge}
          <a className="btn btn--primary" href={mailto} onClick={() => setOpen(false)}>
            Let&apos;s talk
          </a>
        </div>
      </div>
    </>
  )
}
