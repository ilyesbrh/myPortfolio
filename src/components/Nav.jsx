import { useEffect, useState } from 'react'
import { identity, nav } from '../data/content'
import { useStore } from '../store/useStore'
import { scrollTo } from '../hooks/useSmoothScroll'

export function Nav() {
  const section = useStore((s) => s.section)
  const progress = useStore((s) => s.progress)
  const entered = useStore((s) => s.entered)
  const [open, setOpen] = useState(false)

  // Lock the page while the mobile sheet is open, and close it on Escape.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.toggle('menu-open', open)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('menu-open')
    }
  }, [open])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    const el = document.getElementById(id)
    if (el) scrollTo(el, { offset: 0 })
  }

  return (
    <>
      <header className={`nav ${progress > 0.02 ? 'is-scrolled' : ''}`} inert={!entered || undefined}>
        <a className="nav__brand" href="#hero" onClick={go('hero')} data-magnetic="0.2">
          <span className="nav__mark" aria-hidden="true" />
          <span className="nav__name">{identity.short}</span>
          <span className="nav__slash">/</span>
          <span className="nav__role">{identity.role}</span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          {nav.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={go(item.id)}
              className={section === item.id ? 'is-active' : ''}
              aria-current={section === item.id ? 'true' : undefined}
            >
              <span className="nav__idx">{String(i + 1).padStart(2, '0')}</span>
              {item.label}
            </a>
          ))}
        </nav>

        {identity.available ? (
          <a className="nav__status" href={`mailto:${identity.email}`}>
            <span className="pulse" aria-hidden="true" />
            Available for work
          </a>
        ) : null}

        <button
          className={`nav__burger ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <span />
          <span />
        </button>
      </header>

      {/* `inert` (not `hidden`) — the sheet must stay displayed for its opacity
          transition, but must not be focusable or announced while closed. */}
      <div id="mobile-menu" className={`sheet ${open ? 'is-open' : ''}`} inert={!open || undefined}>
        <nav className="sheet__links" aria-label="Sections">
          {nav.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={go(item.id)}
              style={{ '--i': i }}
              className={section === item.id ? 'is-active' : ''}
            >
              <span className="sheet__idx">{String(i + 1).padStart(2, '0')}</span>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="sheet__mail" href={`mailto:${identity.email}`}>
          {identity.email}
        </a>
      </div>

      <div className="progress" aria-hidden="true">
        <div className="progress__fill" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </>
  )
}
