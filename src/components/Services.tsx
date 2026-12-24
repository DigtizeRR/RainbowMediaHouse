import { useState } from 'react'
import { DISCIPLINES, type Content, type Discipline } from '../content/schema'
import type { ServiceCard as Service } from '../site/view'
import { Filters } from './Filters'
import { ServiceCard } from './ServiceCard'

type Props = {
  services: Service[]
  taglines: Content['servicesPage']['taglines']
  ask: Content['servicesPage']['ask']
}

/** Every service, filtered by discipline. */
export function Services({ services, taglines, ask }: Props) {
  const [discipline, setDiscipline] = useState<Discipline | 'All'>('All')
  const shown = services.filter((s) => discipline === 'All' || s.discipline === discipline)

  return (
    <section id="services" aria-labelledby="hs">
      <div className="row">
        <h2 id="hs">{discipline === 'All' ? `${services.length} services` : taglines[discipline]}</h2>
        <Filters label="Filter services" options={DISCIPLINES} value={discipline} onChange={setDiscipline} />
      </div>
      <div className="sgrid" aria-live="polite">
        {shown.map((s) => (
          <ServiceCard key={s.slug} service={s} />
        ))}
        {/* Fills the empty cell when the grid has an odd number of services. */}
        {shown.length % 2 === 1 && (
          <a className="s ask" href="/contact/">
            <div className="pan">
              <b>{ask.panel}</b>
            </div>
            <div className="cap">
              <h3>{ask.title}</h3>
              <p>{ask.text}</p>
            </div>
          </a>
        )}
      </div>
    </section>
  )
}
