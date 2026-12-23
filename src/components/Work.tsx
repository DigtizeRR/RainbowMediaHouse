import { useState, type CSSProperties } from 'react'
import { categories, headings, LIVE_SITE, projects, workNote, type Category, type Project } from '../content/site'
import { rememberScroll } from '../hooks/useProjectRoute'
import { Filters } from './Filters'

function WorkCard({ project: p }: { project: Project }) {
  const link = p.caseStudy
    ? { href: `#${p.caseStudy.id}`, 'data-cur': 'View', onClick: rememberScroll }
    : { href: LIVE_SITE, 'data-cur': 'Visit', target: '_blank', rel: 'noopener' }
  return (
    <a className="card" {...link}>
      <div className="cover" style={{ '--c': p.bg, '--t': p.fg, '--fs': p.size } as CSSProperties}>
        <b>{p.name}</b>
      </div>
      <h3>{p.name}</h3>
      <p>
        {p.categories.join(', ')}. {p.year}
      </p>
    </a>
  )
}

export function Work() {
  const [category, setCategory] = useState<Category | 'All'>('All')
  const shown = projects.filter((p) => category === 'All' || p.categories.includes(category))

  return (
    <section id="work" aria-labelledby="hw">
      <div className="row">
        <h2 id="hw">{headings.work}</h2>
        <Filters label="Filter work" options={categories} value={category} onChange={setCategory} />
      </div>
      <div className="grid">
        {shown.map((p) => (
          <WorkCard key={p.name} project={p} />
        ))}
      </div>
      <p className="note">{workNote}</p>
    </section>
  )
}
