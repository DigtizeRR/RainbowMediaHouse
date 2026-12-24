import { useEffect, useRef, useState } from 'react'
import type { Content } from '../content/schema'
import { useNavMode } from '../hooks/useNavMode'
import { isDark, type Ground } from '../site/view'

type Props = { site: Content['site']; path: string; ground: Ground }

/** While the nav sits on the top of a page it takes that page's text colour and the matching logo. */
export function Nav({ site, path, ground }: Props) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)
  const mode = useNavMode(path === '/')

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

  const onGround = !mode && !open
  const className = ['nav', !(open && mode === 'away') && mode, open && 'open', onGround && !isDark(ground.fg) && 'on-dark']
    .filter(Boolean)
    .join(' ')

  // Half of the links on each side of the logo.
  const half = Math.ceil(site.nav.length / 2)
  const link = (l: Content['site']['nav'][number]) => (
    <a
      key={l.href}
      href={l.href}
      aria-current={path === l.href ? 'page' : l.href !== '/' && path.startsWith(l.href) ? 'true' : undefined}
    >
      {l.label}
    </a>
  )

  return (
    <header className={className} style={onGround ? { color: ground.fg } : undefined}>
      <a className="logo" href="/" aria-label={`${site.name}, home`}>
        <img className="logo-ink" src={site.logo.src} alt="" width="358" height="480" />
        <img className="logo-light" src={site.logoLight.src} alt="" width="358" height="480" />
      </a>
      <nav id="links" className={open ? 'open' : undefined} aria-label="Main">
        <div>{site.nav.slice(0, half).map(link)}</div>
        <div>
          {site.nav.slice(half).map(link)}
          <a className="btn" href={site.cta.href}>
            {site.cta.label}
          </a>
        </div>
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
