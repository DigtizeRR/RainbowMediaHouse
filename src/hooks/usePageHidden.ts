import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

/** True while the browser tab is hidden. Used to pause looping animations. */
export const usePageHidden = () => useSyncExternalStore(subscribe, () => document.hidden, () => false)
