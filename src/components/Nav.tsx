import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { navLinks, SITE_NAME, type CaseProject } from '../content/site'
import { useNavMode } from '../hooks/useNavMode'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { RainbowMark } from './icons'

/** `project`: the project page on screen, if any. Its text colour is used while the nav sits on its cover. */
export function Nav({ project }: { project: CaseProject | undefined }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)
  const mode = useNavMode(!!project)
  const still = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toTop = (e: MouseEvent) => {
    e.preventDefault()
    if (project) window.location.hash = 'home'
    else window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
  }

  const className = ['nav', !(open && mode === 'away') && mode, open && 'open'].filter(Boolean).join(' ')
  const close = () => setOpen(false)

  return (
    <header className={className} style={project && !mode && !open ? { color: project.fg } : undefined}>
      <a className="logo" href="#home" aria-label={`${SITE_NAME}, home`} onClick={toTop}>
        <RainbowMark />
        <span>
          rainbow
          <br />
          media house
        </span>
      </a>
      <nav id="links" className={open ? 'open' : undefined} aria-label="Main">
        {navLinks.map((l) => (
          <a key={l.href} href={l.href} onClick={close}>
            {l.label}
          </a>
        ))}
        <a className="btn" href="#contact" onClick={close}>
          Start a project
        </a>
      </nav>
      <button
        ref={menuRef}
        id="menu"
        className="btn"
        type="button"
        aria-expanded={open}
        aria-controls="links"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  )
}
