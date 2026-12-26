/** Screens of scrolling in which the clouds part, before the camera moves. */
const INTRO_SCREENS = 1.1

/**
 * Where the scroll is in the hero. `intro` 0..1: clouds part, hill and television rise. `camera` 0..1: into the film.
 * With reduced motion the hero is one screen high and rests on the television.
 */
export function heroScroll(hero: HTMLElement) {
  const screen = hero.firstElementChild!.clientHeight
  const run = hero.offsetHeight - screen
  // The query as well: on the first read the page may not have switched to the short hero yet.
  const still = run <= 4 || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = still ? 0 : hero.offsetTop + screen * INTRO_SCREENS
  const end = hero.offsetTop + run
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  return {
    still,
    /** Scroll positions where the camera starts and ends. */
    start,
    end,
    intro: still ? 1 : clamp((window.scrollY - hero.offsetTop) / (start - hero.offsetTop)),
    camera: still ? 0 : clamp((window.scrollY - start) / (end - start)),
  }
}

/** Until here the top of the picture is white cloud, so text on it is dark. */
export const CLOUDY_UNTIL = 0.3
