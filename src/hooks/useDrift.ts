import { useEffect, useRef, type RefObject } from 'react'
import { useDrag } from './useDrag'

const PIXELS_PER_SECOND = 38
const REST_AFTER_TOUCH_MS = 3000
/** Share of its speed a released row keeps after one second. */
const GLIDE = 0.03

/**
 * Drifts a scrollable row sideways. It can be dragged with the mouse or swiped, and rests under the pointer
 * and on keyboard focus. Writes the position directly, so moving never re-renders React.
 * @param sets How often the row repeats its items to look endless. 0: it does not repeat, so it can be dragged but does not drift.
 */
export function useDrift(rowRef: RefObject<HTMLElement | null>, sets: number) {
  /** Where the row is, whether the mouse holds it, and its speed after a drag in pixels per second. */
  const motion = useRef({ at: 0, held: false, speed: 0 })

  const moveBy = (by: number) => {
    const row = rowRef.current!
    if (!sets) return row.scrollBy(by, 0)
    const m = motion.current
    // The visitor scrolled the row: continue from there.
    if (Math.abs(row.scrollLeft - m.at) > 2) m.at = row.scrollLeft
    const set = row.scrollWidth / sets
    m.at = (m.at + by + set) % set
    row.scrollLeft = m.at
  }
  const move = useRef(moveBy)
  useEffect(() => {
    move.current = moveBy
  })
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
    if (!sets || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
        move.current(m.speed * seconds)
        m.speed *= GLIDE ** seconds
        return
      }
      if (now < restUntil || row.matches(':hover') || row.querySelector(':focus-visible')) return
      move.current(PIXELS_PER_SECOND * seconds)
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
  }, [rowRef, sets])
}
