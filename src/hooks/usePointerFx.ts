import { useEffect, type RefObject } from 'react'

/**
 * Cursor follower + hero depth parallax, driven by one rAF loop that stops when everything settles.
 * Fine pointers only; off under reduced motion. Writes styles directly so mouse moves never re-render React.
 */
export function usePointerFx(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const r = root.current
    if (!r) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return

    const cur = r.querySelector<HTMLElement>('.cur')
    const label = r.querySelector<HTMLElement>('.cur-l')
    const hero = r.querySelector<HTMLElement>('.hero')
    const bg = r.querySelector<HTMLElement>('.hero-bg')
    const clouds = r.querySelector<HTMLElement>('.hero-clouds')

    let mx = -100, my = -100, cx = -100, cy = -100
    let hx = 0, hy = 0, px = 0, py = 0
    let raf = 0, live = false

    const tick = () => {
      cx += (mx - cx) * 0.2
      cy += (my - cy) * 0.2
      if (cur) cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`
      if (hero) {
        px += (hx - px) * 0.06
        py += (hy - py) * 0.06
        if (bg) bg.style.transform = `translate3d(${(px * -14).toFixed(2)}px,${(py * -8).toFixed(2)}px,0)`
        if (clouds) clouds.style.transform = `translate3d(${(px * -34).toFixed(2)}px,${(py * -14).toFixed(2)}px,0)`
      }
      const still =
        Math.abs(mx - cx) < 0.1 && Math.abs(my - cy) < 0.1 && Math.abs(hx - px) < 0.002 && Math.abs(hy - py) < 0.002
      if (still) {
        live = false
        return
      }
      raf = requestAnimationFrame(tick)
    }
    const kick = () => {
      if (live) return
      live = true
      raf = requestAnimationFrame(tick)
    }

    const move = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      if (cur) {
        cur.classList.add('on')
        const t = e.target instanceof Element ? e.target : null
        const big = t?.closest<HTMLElement>('[data-cursor]') ?? null
        const link = !big && t?.closest('a,button,input')
        cur.classList.toggle('is-big', !!big)
        cur.classList.toggle('is-link', !!link)
        if (big && label && label.textContent !== big.dataset.cursor) label.textContent = big.dataset.cursor ?? ''
      }
      if (hero && window.scrollY < window.innerHeight) {
        hx = e.clientX / window.innerWidth - 0.5
        hy = e.clientY / window.innerHeight - 0.5
      }
      kick()
    }
    const leave = () => cur?.classList.remove('on')

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [root])
}
