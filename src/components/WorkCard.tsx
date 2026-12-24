import type { WorkCard as Work } from '../site/view'

/** The project's photo with its name on top and categories on frosted glass. */
export function WorkCard({ work: { name, slug, categories, year, cover, bg } }: { work: Work }) {
  return (
    <a className="card tall rise" href={`/work/${slug}/`} data-cur="View" style={{ '--c': bg }}>
      <img src={cover.src} alt={cover.alt} width="1080" height="1080" loading="lazy" style={{ viewTransitionName: `cover-${slug}` }} />
      <h3>{name}</h3>
      <ul className="pills">
        {[...categories, year].map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </a>
  )
}
