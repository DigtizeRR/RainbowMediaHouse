import { useEffect, type RefObject } from 'react'

/** Mouse drag scrolls `el` sideways. Touch and keyboard keep native scrolling. A drag swallows the click that ends it. */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let start: { x: number; scroll: number } | null = null
    let moved = false

    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      start = { x: e.clientX, scroll: el.scrollLeft }
      moved = false
    }
    const move = (e: PointerEvent) => {
      if (!start) return
      const dx = e.clientX - start.x
      if (Math.abs(dx) > 4) {
        moved = true
        el.classList.add('drag')
      }
      el.scrollLeft = start.scroll - dx
    }
    const up = () => {
      start = null
      el.classList.remove('drag')
    }
    const click = (e: MouseEvent) => {
      if (!moved) return
      e.preventDefault()
      e.stopPropagation()
    }

    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('click', click, true)
    }
  }, [ref])
}
