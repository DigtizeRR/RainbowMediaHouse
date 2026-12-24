import { useSyncExternalStore } from 'react'
import { CLOUDY_UNTIL, heroScroll } from './heroScroll'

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
  if (y > hero.offsetHeight - 90) return 'bar'
  const { intro, camera } = heroScroll(hero)
  if (intro < CLOUDY_UNTIL) return 'cloud'
  return camera > 0.2 ? 'away' : ''
}

/**
 * `''` over the top of the page, `'cloud'` over the white clouds that open the home page,
 * `'away'` while the hero camera is moving into the film, `'bar'` over the page.
 */
export const useNavMode = (home: boolean) => useSyncExternalStore(subscribe, read, () => (home ? 'cloud' : ''))
