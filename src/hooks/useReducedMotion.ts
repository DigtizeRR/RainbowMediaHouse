import { useCallback, useSyncExternalStore } from 'react'

/** Whether a media query matches; false on the server. */
export function useMedia(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const q = window.matchMedia(query)
      q.addEventListener('change', onChange)
      return () => q.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
