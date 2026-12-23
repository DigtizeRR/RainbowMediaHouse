import { useRef, type MouseEvent } from 'react'
import { Clients } from './components/Clients'
import { Contact } from './components/Contact'
import { Faq } from './components/Faq'
import { Hero } from './components/hero/Hero'
import { Journal } from './components/Journal'
import { Nav } from './components/Nav'
import { Process } from './components/Process'
import { ProjectPage } from './components/ProjectPage'
import { Services } from './components/Services'
import { Studio } from './components/Studio'
import { Work } from './components/Work'
import { usePageHidden } from './hooks/usePageHidden'
import { usePointerFx } from './hooks/usePointerFx'
import { useProjectRoute } from './hooks/useProjectRoute'

export default function App() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const paused = usePageHidden()
  const project = useProjectRoute()
  usePointerFx(cursorRef)

  // `#services` would leave the project page, so go to its content instead.
  const skipToProject = (e: MouseEvent) => {
    e.preventDefault()
    document.getElementById('case')?.focus()
  }

  return (
    <div className={paused ? 'is-paused' : undefined}>
      <a className="skip" href="#services" onClick={project && skipToProject}>
        Skip to content
      </a>
      <Nav project={project} />
      {/* Stays mounted behind a project page, so filters and scroll position survive the visit. */}
      <main id="home" hidden={!!project}>
        <Hero />
        <Studio />
        <Services />
        <Work />
        <Process />
        <Clients />
        <Journal />
        <Faq />
      </main>
      {project && <ProjectPage project={project} />}
      <Contact />
      <div ref={cursorRef} className="cur" aria-hidden="true" />
    </div>
  )
}
