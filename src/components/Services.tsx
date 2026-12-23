import { useRef, useState, type CSSProperties } from 'react'
import { askCard, disciplines, headings, services, type Discipline, type Service } from '../content/site'
import { Filters } from './Filters'

const names = disciplines.map((d) => d.name)
const dots = Object.fromEntries(disciplines.map((d) => [d.name, d.dot]))

function ServiceCard({ service: { name, discipline, text, panel } }: { service: Service }) {
  return (
    <article className="s">
      {'src' in panel ? (
        <div className="pan">
          <img src={panel.src} alt={panel.alt} width="1280" height="880" loading="lazy" />
        </div>
      ) : (
        <div className="pan" style={{ '--c': panel.bg, '--t': panel.fg } as CSSProperties}>
          <b aria-hidden="true">{name}</b>
        </div>
      )}
      <div className="cap">
        <h3>{name}</h3>
        <span style={{ '--dot': dots[discipline] } as CSSProperties}>{discipline}</span>
        <p>{text}</p>
      </div>
    </article>
  )
}

export function Services() {
  const sectionRef = useRef<HTMLElement>(null)
  const [discipline, setDiscipline] = useState<Discipline | 'All'>('All')
  const [every, setEvery] = useState(false)
  const shown = services.filter((s) => (discipline === 'All' ? every || s.first : s.discipline === discipline))

  const toggleEvery = () => {
    setEvery(!every)
    if (every) sectionRef.current?.scrollIntoView()
  }

  return (
    <section ref={sectionRef} id="services" aria-labelledby="hs">
      <div className="row">
        <h2 id="hs">{headings.services}</h2>
        <Filters label="Filter services" options={names} value={discipline} onChange={setDiscipline} />
      </div>
      <div className="sgrid" aria-live="polite">
        {shown.map((s) => (
          <ServiceCard key={s.name} service={s} />
        ))}
        {shown.length % 2 === 1 && (
          <a className="s ask" href="#contact">
            <div className="pan">
              <b>{askCard.panel}</b>
            </div>
            <div className="cap">
              <h3>{askCard.title}</h3>
              <p>{askCard.text}</p>
            </div>
          </a>
        )}
      </div>
      <p className="more" hidden={discipline !== 'All'}>
        <button className="btn" type="button" onClick={toggleEvery}>
          {every ? 'Show fewer' : `Show all ${services.length} services`}
        </button>
      </p>
    </section>
  )
}
