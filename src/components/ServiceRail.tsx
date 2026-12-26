import { useRef } from 'react'
import { useDrift } from '../hooks/useDrift'
import type { ServiceCard as Service } from '../site/view'
import { ServiceCard } from './ServiceCard'

/** Service cards in an endless row that drifts sideways. */
export function ServiceRail({ services }: { services: Service[] }) {
  const rowRef = useRef<HTMLUListElement>(null)
  useDrift(rowRef, 2)

  return (
    <div className="drift">
      <ul ref={rowRef}>
        {/* Second set is a visual duplicate for the seamless loop. */}
        {[false, true].map((dupe) =>
          services.map((s) => (
            <li key={`${s.slug}${dupe}`} aria-hidden={dupe || undefined}>
              <ServiceCard service={s} dupe={dupe} />
            </li>
          )),
        )}
      </ul>
    </div>
  )
}
