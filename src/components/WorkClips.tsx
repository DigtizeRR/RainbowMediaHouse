import { useLayoutEffect, useRef } from 'react'
import { useDrag } from '../hooks/useDrag'
import type { WorkCard } from '../site/view'
import { Mast } from './Mast'

/** How far the string sags in the middle, in pixels, and how much each card turns with it, in degrees. */
const SAG = 64
const TURN = 7

type Props = { title: string; lead?: string; work: WorkCard[] }

/** Top of the Work page: featured projects clipped to a string. The row can be dragged or swiped when it is wider than the screen. */
export function WorkClips({ title, lead, work }: Props) {
  const rowRef = useRef<HTMLDivElement>(null)
  useDrag(rowRef, { move: (by) => rowRef.current!.scrollBy(by, 0) })
  // The row starts in its middle, where the string hangs lowest.
  useLayoutEffect(() => {
    const row = rowRef.current!
    row.scrollLeft = (row.scrollWidth - row.clientWidth) / 2
  }, [])

  return (
    <div className="hang">
      <Mast title={title} lead={lead} />
      <div className="clips" ref={rowRef}>
        <div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0Q50 200 100 0" />
          </svg>
          <ul>
            {work.map((p, i) => {
              const t = (i + 0.5) / work.length
              return (
                <li key={p.slug} style={{ '--i': i, '--y': `${SAG * 4 * t * (1 - t)}px`, '--turn': `${TURN * (1 - 2 * t)}deg` }}>
                  <a href={`/work/${p.slug}/`}>
                    <img src={p.cover.src} alt="" width="1080" height="1080" />
                    <b>{p.name}</b>
                    <span>{p.categories.join(', ')}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
