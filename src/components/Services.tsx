import { useState } from 'react'
import { DISCIPLINES, type Content, type Discipline } from '../content/schema'
import type { ServiceCard as Service } from '../site/view'
import { Filters } from './Filters'
import { ServiceCard } from './ServiceCard'

type Props = { services: Service[]; page: Content['servicesPage'] }

/** The main services as photo cards, filtered by discipline; the others as links; then tools and the discovery call. */
export function Services({ services, page: { taglines, others, tools, ask } }: Props) {
  const [discipline, setDiscipline] = useState<Discipline | 'All'>('All')
  // Until somebody marks the main services, every service is one.
  const main = services.some((s) => s.main) ? services.filter((s) => s.main) : services
  const rest = services.filter((s) => !main.includes(s))

  return (
    <>
      <section id="services" aria-label="Main services">
        <Filters label="Filter services" options={DISCIPLINES} value={discipline} onChange={setDiscipline} />
        {discipline !== 'All' && <p className="tagline">{taglines[discipline]}</p>}
        <div className="sgrid" aria-live="polite">
          {main
            .filter((s) => discipline === 'All' || s.discipline === discipline)
            .map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
        </div>
      </section>
      {rest.length > 0 && (
        <section id="others" aria-labelledby="ho">
          <h2 id="ho">{others}</h2>
          <div>
            {DISCIPLINES.map((d) => {
              const items = rest.filter((s) => s.discipline === d)
              return (
                items.length > 0 && (
                  <div key={d}>
                    <h3>{d}</h3>
                    <ul>
                      {items.map((s) => (
                        <li key={s.slug}>
                          <a href={`/services/${s.slug}/`} data-pic={s.tall.src || s.picture.src || undefined}>
                            {s.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              )
            })}
          </div>
        </section>
      )}
      {tools.items.length > 0 && (
        <section id="tools" aria-labelledby="ht">
          <h2 id="ht">{tools.heading}</h2>
          <ul>
            {tools.items.map((t) => (
              <li key={t.name}>
                <h3>{t.name}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="ha">
        <a className="ask" href="/contact/">
          <div>
            <h2 id="ha">{ask.title}</h2>
            <p>{ask.text}</p>
          </div>
          <span className="btn">{ask.panel}</span>
        </a>
      </section>
    </>
  )
}
