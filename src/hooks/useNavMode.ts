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

type Mode = 'top' | 'top away' | 'cloud' | 'glass'

function read(): Mode {
  const hero = document.getElementById('hero')
  if (!hero) return window.scrollY > 24 ? 'glass' : 'top'
  if (window.scrollY > hero.offsetHeight - 90) return 'glass'
  const { intro, camera } = heroScroll(hero)
  if (intro < CLOUDY_UNTIL) return 'cloud'
  return camera > 0.2 ? 'top away' : 'top'
}

/**
 * `top` is the start of a page, `cloud` the clouds that open the home page, `glass` everything below.
 * `away` hides the nav while the hero camera moves into the film.
 */
export const useNavMode = (home: boolean) => useSyncExternalStore(subscribe, read, (): Mode => (home ? 'cloud' : 'top'))
