import { useSyncExternalStore } from 'react'

const query = () => window.matchMedia('(prefers-reduced-motion: reduce)')

const subscribe = (onChange: () => void) => {
  const q = query()
  q.addEventListener('change', onChange)
  return () => q.removeEventListener('change', onChange)
}

export const useReducedMotion = () => useSyncExternalStore(subscribe, () => query().matches, () => false)
