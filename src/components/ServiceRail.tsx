import { useEffect, useRef } from 'react'
import { useDrag } from '../hooks/useDrag'
import type { ServiceCard as Service } from '../site/view'
import { ServiceCard } from './ServiceCard'

const PIXELS_PER_SECOND = 38
const REST_AFTER_TOUCH_MS = 3000
/** Share of its speed a released row keeps after one second. */
const GLIDE = 0.03

/**
 * Service cards in an endless row that drifts sideways. It can be dragged with the mouse or swiped,
 * and rests under the pointer and on keyboard focus. Writes the position directly, so moving never re-renders React.
 */
export function ServiceRail({ services }: { services: Service[] }) {
  const rowRef = useRef<HTMLUListElement>(null)
  /** Where the row is, whether the mouse holds it, and its speed after a drag in pixels per second. */
  const motion = useRef({ at: 0, held: false, speed: 0 })

  const moveBy = (by: number) => {
    const row = rowRef.current!
    const m = motion.current
    // The visitor scrolled the row: continue from there.
    if (Math.abs(row.scrollLeft - m.at) > 2) m.at = row.scrollLeft
    const set = row.scrollWidth / 2
    m.at = (m.at + by + set) % set
    row.scrollLeft = m.at
  }
  useDrag(rowRef, {
    move: moveBy,
    grab: () => {
      motion.current.held = true
      motion.current.speed = 0
    },
    drop: (speed) => {
      motion.current.held = false
      motion.current.speed = speed
    },
  })

  useEffect(() => {
    const row = rowRef.current!
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let last = 0
    let restUntil = 0
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const seconds = Math.min(0.1, (now - last) / 1000)
      last = now
      const m = motion.current
      if (m.held) return
      if (Math.abs(m.speed) > PIXELS_PER_SECOND) {
        moveBy(m.speed * seconds)
        m.speed *= GLIDE ** seconds
        return
      }
      if (now < restUntil || row.matches(':hover') || row.querySelector(':focus-visible')) return
      moveBy(PIXELS_PER_SECOND * seconds)
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(step)
    })
    const rest = () => {
      restUntil = performance.now() + REST_AFTER_TOUCH_MS
    }
    io.observe(row)
    row.addEventListener('touchmove', rest, { passive: true })
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      row.removeEventListener('touchmove', rest)
    }
  }, [])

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
    </div>
  )
}
