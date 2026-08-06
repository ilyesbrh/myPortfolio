import { useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Background } from './components/Background'
import { Nav } from './components/Nav'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Work } from './components/sections/Work'
import { Experience } from './components/sections/Experience'
import { Craft } from './components/sections/Craft'
import { Contact } from './components/sections/Contact'
import { ProjectShowcase } from './components/showcase/ProjectShowcase'

import { useSmoothScroll } from './hooks/useSmoothScroll'
import { useReveal } from './hooks/useReveal'

export default function App() {
  useSmoothScroll()
  useReveal()

  // The showcase ("glass OS window") lives here, not inside Work, so it can
  // float above every section and outlive the card that opened it. A single
  // `openProject` holds which project (if any) is open; switching projects
  // inside the window just reassigns this — the dialog itself never remounts.
  const [openProject, setOpenProject] = useState(null)
  const triggerRef = useRef(null)
  // The project whose card/row OPENED the window. The morph layoutId stays
  // pinned to this for the window's whole lifetime — switching projects
  // inside must never re-target the shared layoutId, or Motion releases the
  // previous source element without restoring it and cards/rows are left
  // stuck invisible (the "only one project displays" bug).
  const morphRef = useRef(null)

  const openShowcase = (project, triggerEl) => {
    triggerRef.current = triggerEl ?? null
    morphRef.current = project.index
    setOpenProject(project)
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Background />
      <Nav />

      <main id="main">
        <Hero />
        <About />
        <Work onOpenProject={openShowcase} />
        <Experience />
        <Craft />
        <Contact />
      </main>

      <AnimatePresence>
        {openProject && (
          <ProjectShowcase
            key="project-showcase"
            project={openProject}
            morphIndex={morphRef.current}
            onClose={() => setOpenProject(null)}
            onSwitch={setOpenProject}
            restoreFocusTo={triggerRef.current}
          />
        )}
      </AnimatePresence>
    </>
  )
}
