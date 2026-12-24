import { useEffect, type RefObject } from 'react'

/**
 * Two things that follow the pointer: a round label over `[data-cur]` and a picture over `[data-pic]`.
 * Fine pointers only. Writes styles directly so mouse moves never re-render React.
 */
export function usePointerFx(labelRef: RefObject<HTMLElement | null>, peekRef: RefObject<HTMLImageElement | null>) {
  useEffect(() => {
    const label = labelRef.current
    const peek = peekRef.current
    if (!label || !peek || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const hostOf = (e: PointerEvent, selector: string) =>
      e.target instanceof Element ? e.target.closest<HTMLElement>(selector) : null

    const move = (e: PointerEvent) => {
      const at = `translate3d(${e.clientX}px,${e.clientY}px,0)`
      const named = hostOf(e, '[data-cur]')
      label.classList.toggle('on', !!named)
      if (named) label.textContent = named.dataset.cur!
      label.style.transform = at

      const pictured = hostOf(e, '[data-pic]')
      peek.classList.toggle('on', !!pictured)
      if (pictured && peek.getAttribute('src') !== pictured.dataset.pic) peek.src = pictured.dataset.pic!
      peek.style.transform = at
    }
    const hide = () => {
      label.classList.remove('on')
      peek.classList.remove('on')
    }

    window.addEventListener('pointermove', move, { passive: true })
    // Back can restore the page exactly as it was left.
    window.addEventListener('pagehide', hide)
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pagehide', hide)
      document.documentElement.removeEventListener('pointerleave', hide)
    }
  }, [labelRef, peekRef])
}
