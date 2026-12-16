import type { Ref } from 'react'
import { primaryNav } from '../content/site'
import { useActiveSections } from '../hooks/useActiveSections'
import { useScrolledPast } from '../hooks/useScrolledPast'
import { ArrowUpRight, RainbowMark } from './icons'

type Props = {
  menuOpen: boolean
  onToggleMenu: () => void
  menuButtonRef: Ref<HTMLButtonElement>
}

export function Nav({ menuOpen, onToggleMenu, menuButtonRef }: Props) {
  const compact = useScrolledPast(80)
  const active = useActiveSections()

  return (
    <header className={compact ? 'nav is-compact' : 'nav'}>
      <div className="nav-in">
        <a className="logo" href="#top" aria-label="Rainbow Media House, home">
          <RainbowMark />
          <span>
            rainbow<span>media house</span>
          </span>
        </a>
        <nav className="pill" aria-label="Primary">
          {primaryNav.map((l) => (
            <a key={l.section} href={l.href} className={active[l.section] ? 'is-active' : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav-r">
          <a className="btn btn-ink" href="#contact">
            Start a project <ArrowUpRight />
          </a>
          <button
            ref={menuButtonRef}
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="v6-menu"
            onClick={onToggleMenu}
          >
            Menu
          </button>
        </div>
      </div>
    </header>
  )
}
