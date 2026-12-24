import { Mast } from '../components/Mast'
import { Process } from '../components/Process'
import { WorkCard } from '../components/WorkCard'
import type { PropsOf } from '../site/view'

export function ServicePage({ service, detail, work, more, process }: PropsOf<'service'>) {
  const photos = [service.picture, service.tall].filter((p) => p.src)
  return (
    <>
      <Mast title={service.name} lead={service.text} back={{ href: '/services/', label: detail.back }} />
      <section className="intro">
        <p className="large">{service.intro}</p>
        {service.includes.length > 0 && (
          <div>
            <h2>{detail.includes}</h2>
            <ul className="lines">
              {service.includes.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
      {photos.length > 0 && (
        <div className="photos">
          {photos.map((p) => (
            <div key={p.src}>
              <img src={p.src} alt={p.alt} width="1080" height="1080" loading="lazy" />
            </div>
          ))}
        </div>
      )}
      {work.length > 0 && (
        <section id="work" aria-labelledby="hk">
          <div className="row">
            <h2 id="hk">{detail.work}</h2>
          </div>
          <div className="grid trio">
            {work.map((p) => (
              <WorkCard key={p.slug} work={p} />
            ))}
          </div>
        </section>
      )}
      <Process process={process} />
      <section id="more" aria-labelledby="hm">
        <h2 id="hm">{detail.more}</h2>
        <ul className="index">
          {more.map((s) => (
            <li key={s.slug}>
              <a href={`/services/${s.slug}/`} data-pic={s.picture.src || undefined}>
                <b>{s.name}</b>
                <span>{s.discipline}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
