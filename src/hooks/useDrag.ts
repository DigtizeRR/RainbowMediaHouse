import { useEffect, useRef, type RefObject } from 'react'

/** A press that moves further than this is a drag, not a click on a link. */
const CLICK_SLOP = 6

type Handlers = {
  /** The row should move by this many pixels. */
  move: (by: number) => void
  grab?: () => void
  /** Let go, with the speed in pixels per second; 0 if the row was held still first. */
  drop?: (speed: number) => void
}

/** Moves a row with the mouse. Fingers scroll it natively. The end of a drag never opens a link. */
export function useDrag(ref: RefObject<HTMLElement | null>, handlers: Handlers) {
  const latest = useRef(handlers)
  useEffect(() => {
    latest.current = handlers
  })
  useEffect(() => {
    const row = ref.current!
    let grabbed: number | undefined
    let grabbedAt = 0
    let moved = 0
    let speed = 0

    const grab = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button) return
      grabbed = e.clientX
      grabbedAt = e.timeStamp
      moved = 0
      speed = 0
      latest.current.grab?.()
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
      latest.current.move(by)
    }
    const drop = (e: PointerEvent) => {
      if (grabbed === undefined) return
      grabbed = undefined
      row.classList.remove('held')
      latest.current.drop?.(e.timeStamp - grabbedAt > 80 ? 0 : speed)
    }
    const click = (e: MouseEvent) => {
      // A keyboard click has no pointer travel.
      if (e.detail && moved > CLICK_SLOP) e.preventDefault()
    }
    // Links and pictures would otherwise start the browser's own drag.
    const noNativeDrag = (e: DragEvent) => e.preventDefault()

    row.addEventListener('pointerdown', grab)
    row.addEventListener('click', click)
    row.addEventListener('dragstart', noNativeDrag)
    window.addEventListener('pointermove', drag, { passive: true })
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
    return () => {
      row.removeEventListener('pointerdown', grab)
      row.removeEventListener('click', click)
      row.removeEventListener('dragstart', noNativeDrag)
      window.removeEventListener('pointermove', drag)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', drop)
    }
  }, [ref])
}
