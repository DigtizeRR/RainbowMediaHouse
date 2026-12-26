import { useSyncExternalStore } from 'react'
import { CLOUDY_UNTIL, heroScroll } from './heroScroll'

/** Last scroll went down, so the nav makes way for the page. */
let down = false
let lastY = 0

const subscribe = (onChange: () => void) => {
  const onScroll = () => {
    const y = window.scrollY
    // Ignore the few pixels of a resting finger or trackpad.
    if (Math.abs(y - lastY) > 4) {
      down = y > lastY
      lastY = y
    }
    onChange()
  }
  lastY = window.scrollY
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onChange)
  return () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onChange)
  }
}

/** Height at which the middle of the nav meets the page behind it. */
const NAV_MIDDLE = 38

/** Dark sections and photographs. Pale ones are left out: the nav keeps its dark text there. */
const DARK = '.night,.cols,footer,.cover,.tall,.photos div'

/** Whether dark sections or photographs run behind the whole row of links, not only one side of it. */
function isDarkBehindNav() {
  let from = Infinity
  let to = -Infinity
  for (const el of document.querySelectorAll(DARK)) {
    const { top, bottom, left, right } = el.getBoundingClientRect()
    if (top > NAV_MIDDLE || bottom <= NAV_MIDDLE) continue
    from = Math.min(from, left)
    to = Math.max(to, right)
  }
  return from < innerWidth * 0.3 && to > innerWidth * 0.68
}

type Place = 'top' | 'cloud' | 'light' | 'dark'
type Mode = Place | `${Place} away`

function read(): Mode {
  const hero = document.getElementById('hero')
  const first = hero ?? document.querySelector('main')?.firstElementChild
  if (first && first.getBoundingClientRect().bottom > NAV_MIDDLE) {
    if (!hero) return down && window.scrollY > 40 ? 'top away' : 'top'
    const { intro, camera } = heroScroll(hero)
    if (intro < CLOUDY_UNTIL) return 'cloud'
    return camera > 0.2 ? 'top away' : 'top'
  }
  const place = isDarkBehindNav() ? 'dark' : 'light'
  return down ? `${place} away` : place
}

/**
 * What is behind the nav: `top` is the first section of the page, `cloud` the clouds that open the home page,
 * `light` and `dark` the sections below. `away` hides it: while scrolling down, and while the hero camera moves into the film.
 */
export const useNavMode = (home: boolean) => useSyncExternalStore(subscribe, read, (): Mode => (home ? 'cloud' : 'top'))
