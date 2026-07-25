import { Suspense, lazy, useEffect } from 'react'

import { Loader } from './components/Loader'
import { Cursor } from './components/Cursor'
import { GLBoundary } from './components/GLBoundary'
import { Nav } from './components/Nav'
import { ArtDefs } from './components/ProjectArt'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Work } from './components/sections/Work'
import { Craft } from './components/sections/Craft'
import { Contact } from './components/sections/Contact'

import { useQuality } from './hooks/useQuality'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { usePointer } from './hooks/usePointer'
import { useStore } from './store/useStore'

// The WebGL bundle is the heavy part — keep it off the critical path so the
// loader paints immediately.
const Experience = lazy(() =>
  import('./gl/Experience').then((m) => ({ default: m.Experience }))
)

function useSectionSpy() {
  const setSection = useStore((s) => s.setSection)

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-section]'))
    if (!nodes.length) return

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setSection(visible.target.dataset.section)
      },
      { threshold: [0.2, 0.5, 0.8], rootMargin: '-20% 0px -35% 0px' }
    )

    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [setSection])
}

export default function App() {
  const quality = useQuality()
  const entered = useStore((s) => s.entered)

  usePointer()
  useSmoothScroll(entered)
  useSectionSpy()

  // Always land at the top — restoring scroll into a scroll-driven scene is
  // disorienting and desyncs the morph state.
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('is-entered', entered)
  }, [entered])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {quality ? (
        <GLBoundary>
          <Suspense fallback={null}>
            <Experience quality={quality} />
          </Suspense>
        </GLBoundary>
      ) : null}

      <Loader />
      <Cursor />
      <Nav />
      <ArtDefs />

      {/* Nothing behind the loader is reachable until the visitor enters. */}
      <main id="main" className="content" inert={!entered || undefined}>
        <Hero />
        <About />
        <Work />
        <Craft />
        <Contact />
      </main>

      <div className="grain-overlay" aria-hidden="true" />
    </>
  )
}
