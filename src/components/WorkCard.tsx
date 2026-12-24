import { useState } from 'react'
import type { WorkCard as Work } from '../site/view'

/** A large cover with the name below. Under the pointer it flips through more pictures of the project. */
export function WorkCard({ work: { name, slug, categories, year, cover, bg, shots } }: { work: Work }) {
  // The extra pictures load on the first visit of the pointer.
  const [visited, setVisited] = useState(false)
  return (
    <a className="card" href={`/work/${slug}/`} data-cur="View" onPointerEnter={() => setVisited(true)}>
      <div className="cover" style={{ '--c': bg, viewTransitionName: `cover-${slug}` }}>
        <img src={cover.src} alt={cover.alt} width="1080" height="1080" loading="lazy" />
        {visited && shots.map((src, i) => <img key={src} className="shot" src={src} alt="" style={{ '--i': i }} />)}
      </div>
      <p>{[...categories, year].join(' • ')}</p>
      <h3 aria-label={name}>
        <i aria-hidden="true">→</i>
        <span aria-hidden="true">
          {name.split(' ').map((word, i) => (
            <span key={i} className="roll" data-word={word} style={{ '--i': i }}>
              <span>{word}</span>
            </span>
          ))}
        </span>
      </h3>
    </a>
  )
}
