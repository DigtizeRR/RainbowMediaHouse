import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { findCase, SITE_NAME } from '../content/site'

const HOME_TITLE = document.title

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}
const readHash = () => window.location.hash.slice(1)

/** Call when following a link from Home to a project, so Back can return to the same place. */
export function rememberScroll() {
  window.history.replaceState({ y: window.scrollY }, '')
}

/** The project whose page the address hash asks for; `undefined` means Home. Also sets title, scroll and focus. */
export function useProjectRoute() {
  const project = findCase(useSyncExternalStore(subscribe, readHash))
  const shown = useRef(project)

  // On a fresh visit to `/#work` the browser looks for the section before React has rendered it.
  // Reload and Back keep the browser's own scroll restoration.
  useLayoutEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (visit?.type === 'navigate') document.getElementById(readHash())?.scrollIntoView()
  }, [])

  useLayoutEffect(() => {
    const previous = shown.current
    shown.current = project
    document.title = project ? `${project.name} — ${SITE_NAME}` : HOME_TITLE
    if (project) {
      window.scrollTo(0, 0)
      if (previous !== project) document.getElementById('case')?.focus({ preventScroll: true })
    } else if (previous) {
      const y: unknown = window.history.state?.y
      const target = document.getElementById(readHash())
      if (typeof y === 'number') window.scrollTo(0, y)
      else if (target) target.scrollIntoView()
      else window.scrollTo(0, 0)
    }
  }, [project])

  return project
}
