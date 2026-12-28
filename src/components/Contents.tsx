import { useEffect, useRef, useState } from 'react'
import type { headingsOf } from '../content/headings'

/** A heading counts as reached a little below the place where a jump puts it. */
const REACHED = 140

/** Table of contents of a post: beside the text and always in view, or on small screens a list that opens above it. */
export function Contents({ label, headings }: { label: string; headings: ReturnType<typeof headingsOf> }) {
  const [now, setNow] = useState('')
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const read = () => {
      let last = ''
      for (const { id } of headings) {
        if (document.getElementById(id)!.getBoundingClientRect().top > REACHED) break
        last = id
      }
      setNow(last)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [headings])

  // A list longer than the screen scrolls along. By hand: scrollIntoView would move the page too.
  useEffect(() => {
    const ol = list.current!
    const link = ol.querySelector<HTMLElement>('[aria-current]')
    if (link) ol.scrollTop = link.offsetTop - ol.clientHeight / 2
  }, [now])

  return (
    <nav className={open ? 'toc open' : 'toc'} aria-label={label}>
      <div>
        <p>{label}</p>
        <button type="button" aria-expanded={open} aria-controls="toc" onClick={() => setOpen(!open)}>
          {label}
        </button>
        <ol id="toc" ref={list}>
          {headings.map(({ id, sub, text }) => (
            <li key={id} className={sub ? 'sub' : undefined}>
              <a href={`#${id}`} aria-current={id === now ? 'location' : undefined} onClick={() => setOpen(false)}>
                {text}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
