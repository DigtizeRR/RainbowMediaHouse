import { useEffect, type RefObject } from 'react'

/**
 * Round label that follows the pointer over `[data-cur]` elements. Fine pointers only.
 * Writes styles directly so mouse moves never re-render React.
 */
export function usePointerFx(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const cur = ref.current
    if (!cur || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const move = (e: PointerEvent) => {
      const host = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-cur]') : null
      cur.classList.toggle('on', !!host)
      if (host) cur.textContent = host.dataset.cur!
      cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`
    }
    const hide = () => cur.classList.remove('on')

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('hashchange', hide)
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('hashchange', hide)
      document.documentElement.removeEventListener('pointerleave', hide)
    }
  }, [ref])
}
