import { useState } from 'react'
import { CATEGORIES, type Category } from '../content/schema'
import type { WorkCard as Project } from '../site/view'
import { Filters } from './Filters'
import { WorkCard } from './WorkCard'

/** Every project, filtered by category. */
export function Work({ work }: { work: Project[] }) {
  const [category, setCategory] = useState<Category | 'All'>('All')
  const shown = work.filter((p) => category === 'All' || p.categories.includes(category))

  return (
    <section id="work" aria-labelledby="hk">
      <div className="row">
        <h2 id="hk" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'project' : 'projects'}
        </h2>
        <Filters label="Filter work" options={CATEGORIES} value={category} onChange={setCategory} />
      </div>
      <div className="grid">
        {shown.map((p) => (
          <WorkCard key={p.slug} work={p} />
        ))}
      </div>
    </section>
  )
}
