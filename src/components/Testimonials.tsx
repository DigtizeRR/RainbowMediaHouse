import { useRef } from 'react'
import type { Testimonial } from '../content/schema'
import { Stars } from './Stars'

/** A swipe rail of quotes. The buttons move it by one card. */
export function Testimonials({ heading, testimonials }: { heading: string; testimonials: Testimonial[] }) {
  const railRef = useRef<HTMLUListElement>(null)
  const move = (by: number) => {
    const rail = railRef.current!
    rail.scrollBy({ left: by * rail.firstElementChild!.clientWidth, behavior: 'smooth' })
  }
  if (!testimonials.length) return null

  return (
    <section id="words" aria-labelledby="hw">
      <div className="row">
        <h2 id="hw">{heading}</h2>
        <div className="arrows">
          <button className="btn" type="button" aria-label="Previous quote" onClick={() => move(-1)}>
            ←
          </button>
          <button className="btn" type="button" aria-label="Next quote" onClick={() => move(1)}>
            →
          </button>
        </div>
      </div>
      <ul className="rail" ref={railRef} tabIndex={0} aria-label="Quotes">
        {testimonials.map((t) => (
          <li key={t.name}>
            <figure>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                {t.photo.src ? (
                  <img src={t.photo.src} alt="" width="88" height="88" loading="lazy" />
                ) : (
                  <span className="face" aria-hidden="true">
                    {t.name[0]}
                  </span>
                )}
                <span>
                  <b>{t.name}</b>
                  {[t.role, t.when].filter(Boolean).join(', ')}
                  <Stars count={t.stars} />
                </span>
                {t.logo.src ? (
                  <img className="brand" src={t.logo.src} alt={t.company} width="180" height="135" loading="lazy" />
                ) : (
                  <span className="firm">{t.company}</span>
                )}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
