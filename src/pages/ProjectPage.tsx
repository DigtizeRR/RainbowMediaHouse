import { Words } from '../components/Words'
import type { PropsOf } from '../site/view'

export function ProjectPage({ project, detail, next }: PropsOf<'project'>) {
  const { name, slug, lead, cover, facts, parts, delivered, gallery } = project
  return (
    <article id="case">
      <div className="top">
        <a className="back" href="/work/">
          {detail.back}
        </a>
        <h1>
          <Words text={name} />
        </h1>
        <p className="lead">{lead}</p>
        <div className="shot" style={{ viewTransitionName: `cover-${slug}` }}>
          <img src={cover.src} alt={cover.alt} width="1080" height="1080" fetchPriority="high" />
        </div>
        <dl>
          {facts.map((f) => (
            <div key={f.term}>
              <dt>{f.term}</dt>
              <dd>{f.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      {parts.length > 0 && (
        <section className="story">
          {parts.map((p) => (
            <div key={p.heading} className="rise">
              <h2>{p.heading}</h2>
              <p>{p.text}</p>
            </div>
          ))}
        </section>
      )}
      {gallery.length > 0 && (
        <section className="reel" style={{ '--n': gallery.length }} aria-label="Pictures">
          <div className="window" tabIndex={0} role="group" aria-label="Project pictures">
            <ul>
              {gallery.map((g) => (
                <li key={g.src}>
                  <img src={g.src} alt={g.alt} width="1080" height="1080" loading="lazy" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {delivered.length > 0 && (
        <section className="two">
          <h2>{detail.delivered}</h2>
          <ul className="chips">
            {delivered.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </section>
      )}
      {next.slug !== slug && (
        <section className="onward">
          <a className="next" href={`/work/${next.slug}/`} data-cur="Next">
            <span>
              {detail.next}
              <b>{next.name}</b>
            </span>
            <span className="thumb" style={{ viewTransitionName: `cover-${next.slug}` }}>
              <img src={next.cover.src} alt="" width="1080" height="1080" loading="lazy" />
            </span>
          </a>
        </section>
      )}
    </article>
  )
}
