import type { CSSProperties } from 'react'
import { ALL_WORK_COUNT, LIVE_SITE, projects } from '../content/site'

export function FeaturedWork() {
  return (
    <section className="sec" id="work" data-sec="work" aria-labelledby="v6-wk" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="work-head" data-rv="">
          <h2 className="h2" id="v6-wk">
            Featured work
          </h2>
          <a className="ulink" href={LIVE_SITE} target="_blank" rel="noopener">
            <span>All work ({ALL_WORK_COUNT})</span>
          </a>
        </div>
        <div className="wgrid">
          {projects.map((p, i) => (
            <article
              key={p.name}
              className="wcard"
              data-cursor={p.cursor}
              data-rv=""
              style={{ '--rd': `${(i % 2) * 0.08}s` } as CSSProperties}
            >
              <div className="wcard-pic">
                <div className="slot">{p.name}</div>
              </div>
              <p className="wcard-meta">
                <span>{p.categories.join(' · ')}</span>
                <span>{p.year}</span>
              </p>
              <h3 className="h3">
                <a href={p.href} target="_blank" rel="noopener">
                  {p.name} <span aria-hidden="true">↗</span>
                </a>
              </h3>
              {p.description && <p className="d">{p.description}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
