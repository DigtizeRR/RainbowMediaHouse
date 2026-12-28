import { useSyncExternalStore } from 'react'
import { CLOUDY_UNTIL, heroScroll } from './heroScroll'

/** At the very top of a page the header always shows. */
const TOP = 24
/** Scrolling this far in one direction hides or shows it; less is a trembling finger. */
const TURN = 8

type Place = 'top' | 'cloud' | 'glass'
type Mode = Place | `${Place} away`

function placeNow(): Place {
  const hero = document.getElementById('hero')
  if (!hero) return window.scrollY > TOP ? 'glass' : 'top'
  if (window.scrollY > hero.offsetHeight - 90) return 'glass'
  const { intro, camera } = heroScroll(hero)
  if (intro < CLOUDY_UNTIL) return 'cloud'
  // In front of the film, which can be any colour.
  return camera > 0.2 ? 'glass' : 'top'
}

let place: Place | undefined
let away = false
/** Where the visitor last turned around. */
let turn = 0

function update() {
  // Without the bounce past either end of the page.
  const y = Math.min(Math.max(0, window.scrollY), document.documentElement.scrollHeight - window.innerHeight)
  // In use: the phone menu is open, or the keyboard is in the header.
  const used = document.querySelector('.nav.open, .nav :focus-visible')
  if (used) turn = y
  if (y <= TOP || used) away = false
  else if (y > turn + TURN) away = true
  else if (y < turn - TURN) away = false
  // While it goes on in the same direction the turning point follows.
  if (away ? y > turn : y < turn) turn = y
  // Hidden, it keeps its look, and changes only when it is about to come back: nothing jumps in view.
  if (!away || !place) place = placeNow()
}

const subscribe = (onChange: () => void) => {
  const listener = () => {
    update()
    onChange()
  }
  turn = window.scrollY
  window.addEventListener('scroll', listener, { passive: true })
  window.addEventListener('resize', listener)
  window.addEventListener('focusin', listener)
  return () => {
    window.removeEventListener('scroll', listener)
    window.removeEventListener('resize', listener)
    window.removeEventListener('focusin', listener)
  }
}

const read = (): Mode => {
  place ??= placeNow()
  return away ? `${place} away` : place
}

/**
 * `top` is the start of a page, `cloud` the clouds that open the home page, `glass` everything below.
 * `away` hides the header while the visitor scrolls down; scrolling up brings it back.
 */
export const useNavMode = (home: boolean) => useSyncExternalStore(subscribe, read, (): Mode => (home ? 'cloud' : 'top'))
