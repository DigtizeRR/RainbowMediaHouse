import { useMemo, useState } from 'react'
import { Filters } from '../components/Filters'
import { Mast } from '../components/Mast'
import { WorkCard } from '../components/WorkCard'
import { WorkClips } from '../components/WorkClips'
import { CATEGORIES, type Category } from '../content/schema'
import type { PropsOf } from '../site/view'

/** Projects on a string. The filter changes which ones hang there, and the grid if it is switched on. */
export function WorkPage({ workPage, work }: PropsOf<'work'>) {
  const [category, setCategory] = useState<Category | 'All'>('All')
  const shown = useMemo(() => work.filter((p) => category === 'All' || p.categories.includes(category)), [work, category])

  return (
    <>
      <div className="hang">
        <Mast {...workPage.top} />
        <Filters label="Filter work" options={CATEGORIES} value={category} onChange={setCategory} />
        <h2 className="sr" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'project' : 'projects'}
        </h2>
        {/* A new row per filter, so its cards drop onto the string again. */}
        <WorkClips key={category} work={shown} />
      </div>
      {workPage.grid && (
        <section id="work" aria-label="All projects">
          <div className="grid">
            {shown.map((p) => (
              <WorkCard key={p.slug} work={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
