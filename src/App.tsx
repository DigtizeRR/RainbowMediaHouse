import { useCallback, useRef, useState } from 'react'
import { AiLab } from './components/AiLab'
import { Clients } from './components/Clients'
import { ContactFooter } from './components/ContactFooter'
import { Faq } from './components/Faq'
import { FeaturedWork } from './components/FeaturedWork'
import { Hero } from './components/hero/Hero'
import { Menu } from './components/Menu'
import { Nav } from './components/Nav'
import { Services } from './components/Services'
import { Studio } from './components/Studio'
import { usePageHidden } from './hooks/usePageHidden'
import { usePointerFx } from './hooks/usePointerFx'
import { useReveal } from './hooks/useReveal'

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const paused = usePageHidden()
  useReveal(rootRef)
  usePointerFx(rootRef)

  const closeMenu = useCallback((returnFocus: boolean) => {
    setMenuOpen(false)
    if (returnFocus) menuButtonRef.current?.focus()
  }, [])

  const className = ['v6', 'js', menuOpen && 'menu-open', paused && 'is-paused'].filter(Boolean).join(' ')

  return (
    <div ref={rootRef} id="top" className={className}>
      <div className="cur" aria-hidden="true">
        <div className="cur-d">
          <span className="cur-l">View</span>
        </div>
      </div>
      <Nav menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((o) => !o)} menuButtonRef={menuButtonRef} />
      <Menu open={menuOpen} onClose={closeMenu} />
      <main>
        <Hero />
        <Services />
        <Studio />
        <FeaturedWork />
        <Clients />
        <AiLab />
        <Faq />
      </main>
      <ContactFooter />
    </div>
  )
}
