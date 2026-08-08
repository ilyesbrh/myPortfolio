import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Background } from './components/Background'
import { Nav } from './components/Nav'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Work } from './components/sections/Work'
import { Experience } from './components/sections/Experience'
import { Craft } from './components/sections/Craft'
import { Contact } from './components/sections/Contact'
import { ProjectPage } from './components/project/ProjectPage'
import { MagicTour } from './components/tour/MagicTour'
import { projects } from './data/content'

import { useSmoothScroll, scrollToImmediate } from './hooks/useSmoothScroll'
import { useReveal } from './hooks/useReveal'

// ── Hash routing ────────────────────────────────────────────────────────────
// Only '#/'-prefixed hashes are routes; section anchors (#hero, #work) fall
// through to the home page untouched. (The skip link is handled in-place with
// preventDefault so it can never reach the router.)
const routeFromHash = () => {
  const m = window.location.hash.match(/^#\/project\/([a-z0-9-]+)$/)
  if (!m) return null
  return projects.find((p) => p.slug === m[1]) ?? undefined // undefined ⇒ unknown slug
}

// sessionStorage throws in some privacy modes — navigation must survive that.
const stash = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k)
    } catch {
      return null
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v)
    } catch {}
  },
  remove: (k) => {
    try {
      sessionStorage.removeItem(k)
    } catch {}
  },
}

export default function App() {
  useSmoothScroll()

  const [route, setRoute] = useState(() => routeFromHash() ?? null)
  // Where the visitor was on the home page before entering a project, and the
  // slug of the project whose card opened it — both restored on the way back.
  // (A slug, not a node: home fully remounts, so any saved element is dead.)
  const savedScrollRef = useRef(0)
  const openerSlugRef = useRef(null)
  const firstRunRef = useRef(true)

  useEffect(() => {
    // A dead link on cold load renders home but leaves the bogus hash in the
    // URL; the hashchange listener never fires on mount, so normalize here.
    if (routeFromHash() === undefined) window.location.replace('#')

    const onHash = () => {
      const next = routeFromHash()
      if (next === undefined) {
        window.location.replace('#') // unknown slug → home
        return
      }
      setRoute(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Scroll placement per route: top of a project page; restored position (or
  // pending nav section) on return home. Skipped on first mount so browser
  // scroll restoration and /#section anchor loads keep working. Layout effect:
  // it must run before paint, or the first frame shows the wrong position.
  useLayoutEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false
      return
    }
    if (route) {
      stash.remove('pending-section') // an aborted nav must not hijack the next return
      scrollToImmediate(0)
      return
    }

    // Returning home: the whole page remounts with every [data-reveal] hidden
    // again. Replaying 0.9s reveals over a restored mid-page position reads as
    // a glitch, not a homecoming — show everything instantly, with transitions
    // suppressed for one frame so the class flip itself doesn't animate.
    const root = document.documentElement
    root.classList.add('no-transitions')
    document
      .querySelectorAll('[data-reveal]')
      .forEach((n) => n.classList.add('is-visible'))

    const pending = stash.get('pending-section')
    if (pending) {
      stash.remove('pending-section')
      scrollToImmediate(document.getElementById(pending))
    } else {
      scrollToImmediate(savedScrollRef.current)
      if (openerSlugRef.current) {
        document
          .querySelector(`[data-project-trigger="${openerSlugRef.current}"]`)
          ?.focus({ preventScroll: true })
        openerSlugRef.current = null
      }
    }

    void root.offsetHeight // commit the transition-less state before re-enabling
    requestAnimationFrame(() => root.classList.remove('no-transitions'))
  }, [route])

  // New [data-reveal] nodes mount on every route change — re-observe them.
  useReveal(route ? route.slug : 'home')

  const openProject = (project) => {
    savedScrollRef.current = window.scrollY
    openerSlugRef.current = project.slug
    window.location.hash = `#/project/${project.slug}`
  }

  const skipToMain = (event) => {
    event.preventDefault()
    document.getElementById('main')?.focus()
  }

  return (
    <>
      <a className="skip-link" href="#main" onClick={skipToMain}>
        Skip to content
      </a>

      <Background />
      <Nav onHome={!route} />

      {route ? (
        <main id="main" tabIndex={-1}>
          <ProjectPage
            project={route}
            onBack={() => {
              window.location.hash = ''
            }}
          />
        </main>
      ) : (
        <main id="main" tabIndex={-1}>
          <Hero />
          <About />
          <Work onOpenProject={openProject} />
          <Experience />
          <Craft />
          <Contact />
        </main>
      )}

      {/* Outside the route switch: the magic tour navigates between the home
          page and project pages mid-flight and must survive both. */}
      <MagicTour />
    </>
  )
}
