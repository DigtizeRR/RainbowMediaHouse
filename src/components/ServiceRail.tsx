import { useRef } from 'react'
import { useDrift } from '../hooks/useDrift'
import type { ServiceCard as Service } from '../site/view'
import { ServiceCard } from './ServiceCard'

/** Service cards in an endless row that drifts sideways. Give it a new key when the services change. */
export function ServiceRail({ services }: { services: Service[] }) {
  const rowRef = useRef<HTMLUListElement>(null)
  // Repeats for the seamless loop, enough of them to fill a wide screen beside the first set.
  const sets = Math.ceil(12 / services.length) + 1
  useDrift(rowRef, sets)

  return (
    <div className="drift">
      <ul ref={rowRef}>
        {Array.from({ length: sets }, (_, set) =>
          services.map((s) => (
            <li key={`${s.slug}${set}`} aria-hidden={set > 0 || undefined}>
              <ServiceCard service={s} dupe={set > 0} />
            </li>
          )),
        )}
      </ul>
    </div>
  )
}
