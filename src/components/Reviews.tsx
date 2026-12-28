import { useEffect, useRef, useState } from 'react'
import type { Testimonial } from '../content/schema'

/** One client's words. A long text is cut after a few lines until the visitor asks for the rest. */
function Review({ t, label }: { t: Testimonial; label: string }) {
  const textRef = useRef<HTMLQuoteElement>(null)
  const [open, setOpen] = useState(false)
  const [long, setLong] = useState(false)

  useEffect(() => {
    if (open) return
    const text = textRef.current!
    const measure = new ResizeObserver(() => setLong(text.scrollHeight > text.clientHeight + 1))
    measure.observe(text)
    return () => measure.disconnect()
  }, [open])

  const badge = (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M4 0h16a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z" fill="currentColor" />
      <path d="M5 9.4h3v9.4H5zM6.5 4.8a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM10 9.4h2.9v1.3c.5-.9 1.5-1.6 3-1.6 2.8 0 3.5 1.8 3.5 4.3v5.4h-3v-4.8c0-1.2-.1-2.5-1.6-2.5s-1.8 1.2-1.8 2.4v4.9h-3z" fill="var(--white)" />
    </svg>
  )

  return (
    <figure>
      <figcaption>
        <span className={t.photo.src ? 'face' : 'face firm-logo'}>
          {(t.photo.src || t.logo.src) && <img src={t.photo.src || t.logo.src} alt="" width="104" height="104" loading="lazy" />}
          {t.linkedin && badge}
        </span>
        <span>
          <b>
            {t.linkedin ? (
              <a href={t.linkedin} target="_blank" rel="noopener" aria-label={`${t.name} on LinkedIn`}>
                {t.name}
              </a>
            ) : (
              t.name
            )}
          </b>
          {[t.role, t.company, t.when].filter(Boolean).join(' · ')}
        </span>
      </figcaption>
      {label && (
        <p className="advice">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 10.5 11 3c1.7 0 2.6 1.1 2.3 2.800L12.7 9H19c1.3 0 2.200 1.2 1.9 2.400l-1.7 7c-.2.9-1 1.6-2 1.6H7zM7 10.5H3V20h4" />
          </svg>
          {label}
        </p>
      )}
      <blockquote ref={textRef} className={open ? undefined : 'cut'}>
        {t.quote}
      </blockquote>
      {long && (
        <button type="button" aria-expanded={open} aria-label={`${open ? 'Read less' : 'Read more'}: ${t.name}`} onClick={() => setOpen(!open)}>
          {open ? 'Read less' : 'Read more'}
        </button>
      )}
    </figure>
  )
}

type Props = { heading: string; label: string; testimonials: Testimonial[] }

/** Clients' words as a row of cards: three, two or one at a time, with arrows and a dot per page. */
export function Reviews({ heading, label, testimonials }: Props) {
  const railRef = useRef<HTMLUListElement>(null)
  const [{ page, pages }, setAt] = useState({ page: 0, pages: 1 })

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    // Only a new page renders, not every scroll position.
    const read = () => {
      const pages = Math.max(1, Math.ceil(rail.scrollWidth / rail.clientWidth - 0.05))
      const end = rail.scrollWidth - rail.clientWidth
      // The last page may be less than a full step away.
      const page = rail.scrollLeft > end - 2 ? pages - 1 : Math.min(pages - 2, Math.round(rail.scrollLeft / rail.clientWidth))
      setAt((at) => (at.page === page && at.pages === pages ? at : { page, pages }))
    }
    const resized = new ResizeObserver(read)
    resized.observe(rail)
    rail.addEventListener('scroll', read, { passive: true })
    return () => {
      resized.disconnect()
      rail.removeEventListener('scroll', read)
    }
  }, [])

  if (!testimonials.length) return null
  const go = (to: number) => {
    const rail = railRef.current!
    rail.scrollTo({ left: to * rail.clientWidth, behavior: 'smooth' })
  }

  return (
    <section id="reviews" aria-labelledby="hw">
      <h2 id="hw">{heading}</h2>
      <div className="deck">
        <ul ref={railRef} tabIndex={0} aria-label="Quotes">
          {testimonials.map((t) => (
            <li key={t.name}>
              <Review t={t} label={label} />
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <>
            <button className="turn" type="button" aria-label="Previous quotes" disabled={page === 0} onClick={() => go(page - 1)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                <path d="m15 5-7 7 7 7" />
              </svg>
            </button>
            <div className="dots">
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} type="button" aria-label={`Quotes, page ${i + 1} of ${pages}`} aria-current={i === page || undefined} onClick={() => go(i)} />
              ))}
            </div>
            <button className="turn" type="button" aria-label="Next quotes" disabled={page === pages - 1} onClick={() => go(page + 1)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                <path d="m9 5 7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>
    </section>
  )
}
