import type { WorkCard as Work } from '../site/view'

/** A photo cover. On hover the project's own colour and name slide over it. */
export function WorkCard({ work: { name, slug, categories, year, cover, bg, fg } }: { work: Work }) {
  return (
    <a className="card rise" href={`/work/${slug}/`} data-cur="View">
      <div className="cover" style={{ '--c': bg, '--t': fg, viewTransitionName: `cover-${slug}` }}>
        <img src={cover.src} alt={cover.alt} width="1080" height="1080" loading="lazy" />
        <b aria-hidden="true">{name}</b>
      </div>
      <h3>{name}</h3>
      <p>
        {categories.join(', ')}. {year}
      </p>
    </a>
  )
}
