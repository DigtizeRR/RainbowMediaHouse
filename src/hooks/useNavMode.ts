import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true })
  window.addEventListener('resize', onChange)
  return () => {
    window.removeEventListener('scroll', onChange)
    window.removeEventListener('resize', onChange)
  }
}

function read() {
  const y = window.scrollY
  const hero = document.getElementById('hero')
  if (!hero) return y > 40 ? 'bar' : ''
  const height = hero.offsetHeight
  if (y > height - 90) return 'bar'
  const run = height - hero.firstElementChild!.clientHeight
  return run > 4 && y / run > 0.2 ? 'away' : ''
}

/** `''` over the top of the page, `'away'` while the hero camera is moving into the film, `'bar'` over the page. */
export const useNavMode = () => useSyncExternalStore(subscribe, read, () => '')
