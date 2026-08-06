import { Background } from './components/Background'
import { Nav } from './components/Nav'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Work } from './components/sections/Work'
import { Craft } from './components/sections/Craft'
import { Contact } from './components/sections/Contact'

import { useSmoothScroll } from './hooks/useSmoothScroll'
import { useReveal } from './hooks/useReveal'

export default function App() {
  useSmoothScroll()
  useReveal()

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
        <Work />
        <Craft />
        <Contact />
      </main>
    </>
  )
}
