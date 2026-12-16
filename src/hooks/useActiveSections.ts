import { useEffect, useState } from 'react'

/** Tracks which `[data-sec]` sections cross the middle band of the viewport. */
export function useActiveSections() {
  const [active, setActive] = useState<Record<string, boolean>>({})
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-sec]')
    if (!els.length || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) =>
        setActive((prev) => {
          const next = { ...prev }
          for (const e of entries) next[(e.target as HTMLElement).dataset.sec!] = e.isIntersecting
          return next
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}
