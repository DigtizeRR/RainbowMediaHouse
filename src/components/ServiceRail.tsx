import { useEffect, useRef } from 'react'
import type { ServiceCard as Service } from '../site/view'
import { ServiceCard } from './ServiceCard'

const PIXELS_PER_SECOND = 38
const REST_AFTER_TOUCH_MS = 3000
/** Share of its speed a released row keeps after one second. */
const GLIDE = 0.03
/** A press that moves further than this is a drag, not a click on a card. */
const CLICK_SLOP = 6

/**
 * Service cards in an endless row that drifts sideways. It can be dragged with the mouse or swiped,
 * and rests under the pointer and on keyboard focus. Writes the position directly, so moving never re-renders React.
 */
export function ServiceRail({ services }: { services: Service[] }) {
  const rowRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const row = rowRef.current!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let last = 0
    let at = row.scrollLeft
    let restUntil = 0
    let grabbed: number | undefined
    let grabbedAt = 0
    let moved = 0
    /** Pixels per second, from the drag. */
    let speed = 0

    const moveBy = (by: number) => {
      // The visitor scrolled the row: continue from there.
      if (Math.abs(row.scrollLeft - at) > 2) at = row.scrollLeft
      const set = row.scrollWidth / 2
      at = (at + by + set) % set
      row.scrollLeft = at
    }
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const seconds = Math.min(0.1, (now - last) / 1000)
      last = now
      if (grabbed !== undefined) return
      if (Math.abs(speed) > PIXELS_PER_SECOND) {
        moveBy(speed * seconds)
        speed *= GLIDE ** seconds
        return
      }
      if (now < restUntil || row.matches(':hover') || row.querySelector(':focus-visible')) return
      moveBy(PIXELS_PER_SECOND * seconds)
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(step)
    })

    const rest = () => {
      restUntil = performance.now() + REST_AFTER_TOUCH_MS
    }
    // Fingers scroll the row natively.
    const grab = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button) return
      grabbed = e.clientX
      grabbedAt = e.timeStamp
      moved = 0
      speed = 0
    }
    const drag = (e: PointerEvent) => {
      if (grabbed === undefined) return
      const by = grabbed - e.clientX
      const seconds = Math.max(0.001, (e.timeStamp - grabbedAt) / 1000)
      grabbed = e.clientX
      grabbedAt = e.timeStamp
      moved += Math.abs(by)
      speed = speed * 0.6 + (by / seconds) * 0.4
      if (moved > CLICK_SLOP) row.classList.add('held')
      moveBy(by)
    }
    const drop = (e: PointerEvent) => {
      if (grabbed === undefined) return
      grabbed = undefined
      row.classList.remove('held')
      // Held still before letting go: no glide.
      if (e.timeStamp - grabbedAt > 80) speed = 0
    }
    const click = (e: MouseEvent) => {
      // A keyboard click has no pointer travel.
      if (e.detail && moved > CLICK_SLOP) e.preventDefault()
    }
    // Links and pictures would otherwise start the browser's own drag.
    const noNativeDrag = (e: DragEvent) => e.preventDefault()

    io.observe(row)
    row.addEventListener('touchmove', rest, { passive: true })
    row.addEventListener('pointerdown', grab)
    row.addEventListener('click', click)
    row.addEventListener('dragstart', noNativeDrag)
    window.addEventListener('pointermove', drag, { passive: true })
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      row.removeEventListener('touchmove', rest)
      row.removeEventListener('pointerdown', grab)
      row.removeEventListener('click', click)
      row.removeEventListener('dragstart', noNativeDrag)
      window.removeEventListener('pointermove', drag)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', drop)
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
