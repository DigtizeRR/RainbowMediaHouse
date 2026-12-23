import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true })
  window.addEventListener('resize', onChange)
  return () => {
    window.removeEventListener('scroll', onChange)
    window.removeEventListener('resize', onChange)
  }
}

/** `''` over the artwork, `'away'` while the camera is moving into the film, `'bar'` over the page. */
export function useNavMode(onProject: boolean) {
  return useSyncExternalStore(subscribe, () => {
    const y = window.scrollY
    if (onProject) return y > 40 ? 'bar' : ''
    const hero = document.getElementById('hero')
    if (!hero) return ''
    const height = hero.offsetHeight
    if (y > height - 90) return 'bar'
    const run = height - hero.firstElementChild!.clientHeight
    return run > 4 && y / run > 0.2 ? 'away' : ''
  })
}
