import { useEffect, useRef, useState } from 'react'
import type { ServiceCard as Service } from '../site/view'
import { ServiceCard } from './ServiceCard'

const PIXELS_PER_SECOND = 38
const REST_AFTER_TOUCH_MS = 3000

/** Service cards in an endless row that drifts sideways and can be swiped. It rests under the pointer and on focus. */
export function ServiceRail({ services }: { services: Service[] }) {
  const rowRef = useRef<HTMLUListElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const row = rowRef.current!
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let last = 0
    let at = row.scrollLeft
    let restUntil = 0
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const seconds = Math.min(0.1, (now - last) / 1000)
      last = now
      if (now < restUntil || row.matches(':hover') || row.contains(document.activeElement)) return
      // The visitor moved the row: continue from there.
      if (Math.abs(row.scrollLeft - at) > 2) at = row.scrollLeft
      at += PIXELS_PER_SECOND * seconds
      const set = row.scrollWidth / 2
      if (at >= set) at -= set
      row.scrollLeft = at
    }
    const rest = () => {
      restUntil = performance.now() + REST_AFTER_TOUCH_MS
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(step)
    })
    io.observe(row)
    row.addEventListener('touchmove', rest, { passive: true })
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      row.removeEventListener('touchmove', rest)
    }
  }, [paused])

  return (
    <div className="drift">
      <ul ref={rowRef}>
        {/* Second set is a visual duplicate for the seamless loop. */}
        {[false, true].map((dupe) =>
          services.map((s) => (
            <li key={`${s.slug}${dupe}`} aria-hidden={dupe || undefined}>
              <ServiceCard service={s} dupe={dupe} />
            </li>
          )),
        )}
      </ul>
      <button className="btn" type="button" onClick={() => setPaused(!paused)}>
        {paused ? 'Play' : 'Pause'}
      </button>
    </div>
  )
}
