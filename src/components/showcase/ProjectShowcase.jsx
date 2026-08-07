// ── ProjectShowcase — the "glass OS window" a project card morphs into ─────
// Opened from Work.jsx via a shared layoutId (see artVars/layoutId below):
// the card's artwork pane and this window's header art strip carry the same
// `art-${project.index}` id, so Motion's shared-layout FLIP visibly grows
// one into the other instead of a page navigation or a plain modal pop-in.
//
// Rendered once at the App level inside <AnimatePresence>, kept mounted for
// the whole time a project is open — switching projects (bottom rail / arrow
// keys) just swaps the `project` prop in place, it never unmounts.

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { projects } from '../../data/content'
import { stopScroll, startScroll } from '../../hooks/useSmoothScroll'
import { FairyDust } from './FairyDust'
import { ScreenshotPanel } from './ScreenshotPanel'
import { artVars, MUTED_ART, slugify } from './showcase-utils'
import '../../styles/showcase.css'

const EASE = [0.22, 1, 0.36, 1]

const Arrow = ({ size = 15 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
  >
    <path d="M5 12h14m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </svg>
)

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ProjectShowcase({ project, morphIndex, onClose, onSwitch, restoreFocusTo }) {
  const reduced = useReducedMotion()
  const paneRef = useRef(null)
  const closeBtnRef = useRef(null)
  const mountedRef = useRef(false)

  const [shotIndex, setShotIndex] = useState(0)
  const [burst, setBurst] = useState(null)

  const activeIndex = projects.findIndex((p) => p.index === project.index)
  const slug = useMemo(() => slugify(project.title), [project.title])
  const hasLiveHref = Boolean(project.href) && project.href !== '#'

  // A new project resets which screenshot is showing.
  useEffect(() => {
    setShotIndex(0)
  }, [project.index])

  // Fairy-dust shimmer — light motes rise off the window's top edge, glints
  // catch on it. The rect is read from the pane itself (stable the instant
  // the window mounts, unlike the morphing art strip, which is mid-FLIP);
  // the hues keep the particles in the open project's own palette.
  const fireBurst = (intensity = 1) => {
    if (reduced) return
    const rect = paneRef.current?.getBoundingClientRect()
    if (!rect) return
    setBurst({
      rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      hues: [project.art.hueA, project.art.hueB],
      intensity,
      key: `${Date.now()}-${Math.random()}`,
    })
  }

  // One-time "open" burst.
  useEffect(() => {
    fireBurst(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // "Switch" burst — React runs every effect once on mount regardless of its
  // dependency array, so without this guard the mount commit would fire
  // *both* effects above and double the opening burst. mountedRef is scoped
  // to this effect alone and flips only on its own first run, independent of
  // the effect above, so it can't race it.
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    // Quieter than the opening shimmer — a switch is a smaller event.
    fireBurst(0.6)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.index])

  // Scroll lock + focus in on mount, restore both on unmount (which
  // AnimatePresence delays until the exit animation actually finishes).
  // The is-showcase-open class freezes the page's decorative animation loops
  // behind the veil (see showcase.css) so the full-screen backdrop blur isn't
  // forced to re-sample every frame for the whole time the window is open.
  useEffect(() => {
    stopScroll()
    document.documentElement.classList.add('is-showcase-open')
    ;(closeBtnRef.current ?? paneRef.current)?.focus()
    return () => {
      startScroll()
      document.documentElement.classList.remove('is-showcase-open')
      restoreFocusTo?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Esc closes, Left/Right switch projects, Tab is trapped inside the pane.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key === 'ArrowRight') {
        onSwitch(projects[(activeIndex + 1) % projects.length])
        return
      }
      if (event.key === 'ArrowLeft') {
        onSwitch(projects[(activeIndex - 1 + projects.length) % projects.length])
        return
      }
      if (event.key === 'Tab') {
        const root = paneRef.current
        if (!root) return
        const focusables = Array.from(root.querySelectorAll(FOCUSABLE))
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, onClose, onSwitch])

  const paneMotion = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.94 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.96 },
      }

  const contentMotion = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
      }

  return (
    <>
      <motion.div
        className="showcase__veil"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Static glow — a blurred gradient div, opacity-only fade, no motion */}
      {!reduced && <div className="showcase__glow" aria-hidden="true" />}

      {!reduced && <FairyDust burst={burst} />}

      <div className="showcase__root">
        <motion.div
          ref={paneRef}
          className="showcase__window glass glass--strong glass-sheen"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`showcase-title-${project.index}`}
          tabIndex={-1}
          initial={paneMotion.initial}
          animate={paneMotion.animate}
          exit={paneMotion.exit}
          transition={{ duration: reduced ? 0.2 : 0.5, ease: EASE }}
        >
          {/* ── Title bar ── */}
          <div className="showcase__titlebar">
            <div className="showcase__dots" aria-hidden="true">
              <span className="showcase__dot" style={{ background: 'var(--blob-rose)' }} />
              <span className="showcase__dot" style={{ background: 'var(--blob-lemon)' }} />
              <span className="showcase__dot" style={{ background: 'var(--blob-mint)' }} />
            </div>
            <span className="showcase__filename">case/{slug}.md</span>
            <button
              ref={closeBtnRef}
              type="button"
              className="showcase__close"
              onClick={onClose}
              aria-label="Close project"
            >
              <CloseIcon />
            </button>
          </div>

          {/* ── Header art strip — the morph target ──
              The layoutId is pinned to the project that OPENED the window
              (morphIndex), never the currently displayed one. Re-targeting a
              shared layoutId mid-flight makes Motion release the old source
              element without restoring it — every project you visited would
              leave its card/row stuck invisible. Switching projects instead
              crossfades the gradient fill inside this one stable strip. */}
          <motion.div
            className="showcase__art"
            layoutId={reduced ? undefined : `art-${morphIndex ?? project.index}`}
            aria-hidden="true"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={project.index}
                className="showcase__art-fill"
                style={artVars(project, MUTED_ART)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              />
            </AnimatePresence>
          </motion.div>

          {/* ── Body ── */}
          {/* data-lenis-prevent: a stopped Lenis still preventDefaults wheel
              events page-wide; this exempts the popup's own scroll areas */}
          <div className="showcase__body" data-lenis-prevent>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.index}
                className="showcase__meta-col"
                initial={contentMotion.initial}
                animate={contentMotion.animate}
                exit={contentMotion.exit}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <p className="showcase__meta">
                  <span className="showcase__meta-index">{project.index}</span>
                  <span className="showcase__meta-line" aria-hidden="true" />
                  <span className="showcase__meta-year">{project.year}</span>
                </p>

                <h2 id={`showcase-title-${project.index}`} className="showcase__title">
                  {project.title}
                </h2>
                <p className="showcase__role">{project.role}</p>
                <p className="showcase__blurb">{project.blurb}</p>

                <ul className="showcase__stack">
                  {project.stack.map((tech) => (
                    <li className="showcase__tag" key={tech}>
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="showcase__foot">
                  <span className="showcase__metric text-grad">{project.metric}</span>
                  {hasLiveHref ? (
                    <a
                      className="btn btn--ghost showcase__visit"
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Visit live
                      <Arrow />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--ghost showcase__visit"
                      disabled
                      title="Coming soon"
                    >
                      Visit live
                      <Arrow />
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Drawing effect: this rule strokes itself in once, on open */}
            <svg className="showcase__divider showcase__divider--v" aria-hidden="true" preserveAspectRatio="none">
              <line x1="0" y1="0" x2="0" y2="100%" pathLength="100" />
            </svg>

            <div className="showcase__shots-col">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={project.index}
                  initial={contentMotion.initial}
                  animate={contentMotion.animate}
                  exit={contentMotion.exit}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <ScreenshotPanel project={project} shotIndex={shotIndex} onShotChange={setShotIndex} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <svg className="showcase__divider showcase__divider--h" aria-hidden="true" preserveAspectRatio="none">
            <line x1="0" y1="0" x2="100%" y2="0" pathLength="100" />
          </svg>

          {/* ── Bottom rail — project switcher ── */}
          <nav className="showcase__rail" aria-label="Switch project" data-lenis-prevent>
            {projects.map((p) => {
              const isActive = p.index === project.index
              return (
                <button
                  key={p.index}
                  type="button"
                  className={`showcase__tab${isActive ? ' is-active' : ''}`}
                  onClick={() => onSwitch(p)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className="showcase__tab-num">{p.index}</span>
                  <span className="showcase__tab-title">{p.title}</span>
                  {isActive && (
                    <motion.span
                      className="showcase__tab-underline"
                      layoutId="showcase-tab-underline"
                      transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 32 }}
                    />
                  )}
                </button>
              )
            })}
          </nav>
        </motion.div>
      </div>
    </>
  )
}
