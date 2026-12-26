import { useState } from 'react'
import { DISCIPLINES, type Content, type Discipline } from '../content/schema'
import type { ServiceCard as Service } from '../site/view'
import { Filters } from './Filters'
import { ServiceCard } from './ServiceCard'

type Props = { services: Service[]; page: Content['servicesPage'] }

/** The main services as photo cards, or every service of one discipline; then tools with the other services, and the discovery call. */
export function Services({ services, page: { taglines, tools, ask } }: Props) {
  const [discipline, setDiscipline] = useState<Discipline | 'All'>('All')
  // Until somebody marks the main services, every service is one.
  const main = services.some((s) => s.main) ? services.filter((s) => s.main) : services
  const rest = services.filter((s) => !main.includes(s))
  const shown = discipline === 'All' ? main : [...main, ...rest].filter((s) => s.discipline === discipline)

  return (
    <>
      <section id="services" aria-label="Services">
        <Filters label="Filter services" options={DISCIPLINES} value={discipline} onChange={setDiscipline} />
        {discipline !== 'All' && <p className="tagline">{taglines[discipline]}</p>}
        <div className="sgrid" aria-live="polite">
          {shown.map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>
      </section>
      {tools.items.length + rest.length > 0 && (
        <section id="tools" aria-labelledby="ht">
          <h2 id="ht">{tools.heading}</h2>
          <ul>
            {tools.items.map((t) => (
              <li key={t.name}>
                <a href="/contact/">
                  <h3>{t.name}</h3>
                  {t.text && <p>{t.text}</p>}
                </a>
              </li>
            ))}
          </ul>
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
