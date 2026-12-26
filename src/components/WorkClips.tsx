import { useLayoutEffect, useRef } from 'react'
import { useDrift } from '../hooks/useDrift'
import type { WorkCard } from '../site/view'

/** How far a card at the edge of the screen turns with the string, in degrees. */
const TURN = 7
/** Fewer cards hang still in the middle. */
const LOOPS_FROM = 5
/** Enough repeats to fill a very wide screen with five cards. */
const SETS = 3

/** Projects clipped to a string that spans the screen. The cards travel along it and follow its curve. */
export function WorkClips({ work }: { work: WorkCard[] }) {
  const rowRef = useRef<HTMLDivElement>(null)
  const stringRef = useRef<SVGSVGElement>(null)
  const sets = work.length >= LOOPS_FROM ? SETS : 0
  useDrift(rowRef, sets)

  useLayoutEffect(() => {
    const row = rowRef.current!
    const string = stringRef.current!
    const cards = [...row.querySelectorAll('li')]
    const hang = () => {
      const { scrollLeft, clientWidth } = row
      const sag = string.clientHeight
      const at = cards.map((c) => (c.offsetLeft + c.offsetWidth / 2 - scrollLeft) / clientWidth)
      cards.forEach((card, i) => {
        const t = Math.min(1.2, Math.max(-0.2, at[i]))
        card.style.translate = `0 ${4 * sag * t * (1 - t)}px`
        card.style.rotate = `${TURN * (1 - 2 * t)}deg`
      })
    }
    // Start with the third card in the middle, so the first five are in view.
    if (sets) {
      const start = cards[2].offsetLeft + cards[2].offsetWidth / 2 - row.clientWidth / 2
      row.scrollLeft = start < 0 ? start + row.scrollWidth / sets : start
    }
    hang()
    const resized = new ResizeObserver(hang)
    resized.observe(row)
    row.addEventListener('scroll', hang, { passive: true })
    return () => {
      resized.disconnect()
      row.removeEventListener('scroll', hang)
    }
  }, [work, sets])

  return (
    <div className="clips">
      <svg ref={stringRef} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0Q50 200 100 0" />
      </svg>
      <div
        ref={rowRef}
        onFocus={(e) => {
          if (e.target.matches(':focus-visible')) e.target.scrollIntoView({ block: 'nearest', inline: 'center' })
        }}
      >
        <ul>
          {Array.from({ length: sets || 1 }, (_, set) =>
            work.map((p, i) => (
              <li key={`${p.slug}${set}`} aria-hidden={set > 0 || undefined} style={{ '--i': i }}>
                <a href={`/work/${p.slug}/`} tabIndex={set ? -1 : undefined}>
                  <img src={p.cover.src} alt="" width="1080" height="1080" />
                  <b>{p.name}</b>
                  <span>{p.categories.join(', ')}</span>
                </a>
              </li>
            )),
          )}
        </ul>
      </div>
    </div>
  )
}
