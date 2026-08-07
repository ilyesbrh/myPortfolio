// ── ScreenshotPanel — procedural "fake browser" screenshots ─────────────────
// The projects have no real screenshots yet, so each of the three shots
// (Dashboard / Detail / Mobile) is a browser-chrome frame filled with the
// project's own gradient palette plus a CSS skeleton UI — hairline header,
// sidebar blocks, content lines of varying width. Nothing here is an image.

import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { artVars, MUTED_ART, slugify } from './showcase-utils'

const EASE = [0.22, 1, 0.36, 1]

// Per-label skeleton recipe — just enough variation that the three shots
// read as different screens rather than the same rectangle three times.
const SKELETON = {
  Dashboard: { sidebar: true, cards: 3, lines: ['88%', '64%', '92%', '70%', '80%'] },
  Detail: { sidebar: false, cards: 1, lines: ['70%', '95%', '88%', '92%', '60%', '84%', '76%'] },
  Mobile: { sidebar: false, cards: 2, lines: ['82%', '58%', '90%'], mobile: true },
}

function SkeletonUI({ label }) {
  const cfg = SKELETON[label] ?? SKELETON.Dashboard
  return (
    <div className={`showcase__skel${cfg.mobile ? ' showcase__skel--mobile' : ''}`}>
      <div className="showcase__skel-bar" />
      <div className="showcase__skel-main">
        {cfg.sidebar && (
          <div className="showcase__skel-side">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="showcase__skel-item" />
            ))}
          </div>
        )}
        <div className="showcase__skel-content">
          {cfg.cards > 0 && (
            <div className="showcase__skel-cards">
              {Array.from({ length: cfg.cards }).map((_, i) => (
                <div key={i} className="showcase__skel-card" />
              ))}
            </div>
          )}
          {cfg.lines.map((w, i) => (
            <div key={i} className="showcase__skel-line" style={{ width: w }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function ScreenshotPanel({ project, shotIndex, onShotChange }) {
  const reduced = useReducedMotion()
  const shots = project.shots ?? []
  const active = shots[shotIndex] ?? shots[0]
  const slug = slugify(project.title)
  const isMobile = active?.label === 'Mobile' || active?.portrait

  return (
    <div className="showcase__shots" style={artVars(project, MUTED_ART)}>
      <div className="showcase__browser">
        <div className="showcase__browser-bar">
          <span className="showcase__browser-dot" aria-hidden="true" />
          <span className="showcase__browser-dot" aria-hidden="true" />
          <span className="showcase__browser-dot" aria-hidden="true" />
          <span className="showcase__browser-url">
            {slug}.app/{active?.label?.toLowerCase() ?? 'preview'}
          </span>
        </div>

        <div className={`showcase__browser-viewport${isMobile ? ' is-mobile' : ''}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={shotIndex}
              className="showcase__browser-frame"
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              {active?.src ? (
                <img
                  className="showcase__shot-img"
                  src={active.src}
                  alt={`${project.title} — ${active.label}`}
                  loading="lazy"
                  style={active.pos ? { objectPosition: active.pos } : undefined}
                />
              ) : (
                <SkeletonUI label={active?.label} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="showcase__thumbs" role="tablist" aria-label="Screenshots">
        {shots.map((shot, i) => (
          <button
            key={shot.label}
            type="button"
            role="tab"
            aria-selected={i === shotIndex}
            className={`showcase__thumb${i === shotIndex ? ' is-active' : ''}`}
            onClick={() => onShotChange(i)}
          >
            <span className="showcase__thumb-swatch" aria-hidden="true" />
            <span className="showcase__thumb-label">{shot.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
