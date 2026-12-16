import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { EMAIL, menuLinks } from '../content/site'
import { ArrowUpRight } from './icons'

type Props = {
  open: boolean
  /** `returnFocus`: move focus back to the Menu button (not wanted when a link navigates). */
  onClose: (returnFocus: boolean) => void
}

/** Slide-out menu dialog. Open/close classes live on the `.v6` root (`menu-open`). */
export function Menu({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose(true)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Layout effect so the lock lifts before a menu link's default scroll runs.
  useLayoutEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prev
    }
  }, [open])

  // Keep Tab inside the dialog while it is open.
  const trapTab = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !panelRef.current) return
    const items = panelRef.current.querySelectorAll<HTMLElement>('a[href], button')
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      <div className="scrim" aria-hidden="true" onClick={() => onClose(true)} />
      <div
        ref={panelRef}
        className="menu"
        id="v6-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        onKeyDown={trapTab}
      >
        <div className="menu-top">
          <span className="logo">rainbow media house</span>
          <button ref={closeRef} className="menu-btn" type="button" onClick={() => onClose(true)}>
            Close
          </button>
        </div>
        <nav className="menu-links" aria-label="Menu">
          {menuLinks.map((l, i) => (
            <a key={l.href} href={l.href} onClick={() => onClose(false)}>
              {l.label} <span>{String(i + 1).padStart(2, '0')}</span>
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <a className="ulink" href={`mailto:${EMAIL}`}>
            <span>{EMAIL}</span>
          </a>
          <a className="btn btn-ink" href="#contact" onClick={() => onClose(false)}>
            Start a project <ArrowUpRight />
          </a>
        </div>
      </div>
    </>
  )
}
