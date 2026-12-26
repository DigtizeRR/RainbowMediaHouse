import type { Content, Testimonial } from '../content/schema'

type Props = { heading: string; screenshots: Content['about']['screenshots']; testimonials: Testimonial[] }

/** Screenshots and quotes like paper cut-outs pinned over each other. On phones they lie in one column. */
export function PaperWall({ heading, screenshots, testimonials }: Props) {
  if (!screenshots.length && !testimonials.length) return null
  return (
    <section id="paper" aria-labelledby="hw">
      <h2 id="hw">{heading}</h2>
      <ul>
        {screenshots.map((s) => (
          <li key={s.src}>
            <img src={s.src} alt={s.alt} loading="lazy" />
          </li>
        ))}
        {testimonials.map((t) => (
          <li key={t.name}>
            <figure>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                <b>{t.name}</b>
                {t.company}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
