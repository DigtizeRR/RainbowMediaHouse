import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Testimonial } from '../content/schema'
import { useReducedMotion } from '../hooks/useReducedMotion'

/** One client's words. A long text is cut after a few lines until the visitor asks for the rest. */
function Review({ t, label, open, toggle, dupe }: { t: Testimonial; label: string; open: boolean; toggle: () => void; dupe: boolean }) {
  const textRef = useRef<HTMLQuoteElement>(null)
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
              <a href={t.linkedin} target="_blank" rel="noopener" tabIndex={dupe ? -1 : undefined} aria-label={`${t.name} on LinkedIn`}>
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
        <button type="button" tabIndex={dupe ? -1 : undefined} aria-expanded={open} aria-label={`${open ? 'Read less' : 'Read more'}: ${t.name}`} onClick={toggle}>
          {open ? 'Read less' : 'Read more'}
        </button>
      )}
    </figure>
  )
}

type Props = { heading: string; label: string; testimonials: Testimonial[] }

/** Repeats of the quotes, so that there is always one on both sides. */
const SETS = 3
/** Time to read a cut quote before the next one comes. */
const READ_MS = 5000

/** Clients' words as an endless row of cards: three, two or one at a time, with arrows and a dot per quote. */
export function Reviews({ heading, label, testimonials }: Props) {
  const railRef = useRef<HTMLUListElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()
  const count = testimonials.length
  /** Cards that fit side by side. If all of them fit, nothing moves. */
  const [fit, setFit] = useState(count)
  const [at, setAt] = useState(0)
  /** By name, so that a quote stays open when its repeat takes over. */
  const [open, setOpen] = useState<string[]>([])
  const sets = count > fit ? SETS : 1
  /** The card a move is on its way to, so that quick clicks add up. */
  const goal = useRef<number>(undefined)

  const step = () => railRef.current!.scrollWidth / (count * sets)
  /** Back to the middle repeat. It looks the same there, so nobody sees it. */
  const centre = () => {
    const rail = railRef.current!
    const card = Math.round(rail.scrollLeft / step())
    const by = card < count ? count : card >= 2 * count ? -count : 0
    if (!by) return
    rail.scrollLeft += by * step()
    if (goal.current !== undefined) goal.current += by
  }

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const resized = new ResizeObserver(() => setFit(Math.round(rail.clientWidth / rail.firstElementChild!.clientWidth)))
    resized.observe(rail)
    return () => resized.disconnect()
  }, [])

  useLayoutEffect(() => {
    const rail = railRef.current
    if (!rail || sets === 1) return
    centre()
    let rest = 0
    // Only a new card renders, not every scroll position.
    const read = () => {
      const card = rail.scrollLeft / step()
      setAt(Math.round(card) % count)
      window.clearTimeout(rest)
      // Between two cards a finger may still hold the row.
      rest = window.setTimeout(() => {
        const now = rail.scrollLeft / step()
        goal.current = undefined
        if (Math.abs(now - Math.round(now)) < 0.02) centre()
      }, 140)
    }
    rail.addEventListener('scroll', read, { passive: true })
    return () => {
      window.clearTimeout(rest)
      rail.removeEventListener('scroll', read)
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- `step` and `centre` only read these two
  }, [sets, count])

  const move = (by: number) => {
    centre()
    const rail = railRef.current!
    goal.current = Math.min(SETS * count - fit, Math.max(0, (goal.current ?? Math.round(rail.scrollLeft / step())) + by))
    rail.scrollTo({ left: goal.current * step(), behavior: 'smooth' })
  }

  const next = useRef(move)
  useEffect(() => {
    next.current = move
  })
  const reading = open.length > 0
  // Slides on by itself, but not while somebody points at it, uses it, has a quote open, or cannot see it.
  useEffect(() => {
    if (calm || sets === 1 || reading) return
    const deck = deckRef.current!
    // On a touch screen :hover stays after a tap.
    const mouse = window.matchMedia('(hover: hover)').matches
    let timer = 0
    let visible = false
    const wait = () => {
      window.clearInterval(timer)
      if (!visible) return
      timer = window.setInterval(() => {
        if (!document.hidden && !(mouse && deck.matches(':hover')) && !deck.querySelector(':focus-visible')) next.current(1)
      }, READ_MS)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wait()
    }, { threshold: 0.4 })
    io.observe(deck)
    // After a click, a swipe or the pointer leaving, the full time starts again.
    const events = ['pointerleave', 'click', 'touchstart', 'touchend'] as const
    for (const type of events) deck.addEventListener(type, wait, { passive: true })
    return () => {
      io.disconnect()
      window.clearInterval(timer)
      for (const type of events) deck.removeEventListener(type, wait)
    }
  }, [calm, sets, reading])

  if (!count) return null
  return (
    <section id="reviews" aria-labelledby="hw">
      <h2 id="hw">{heading}</h2>
      <div className="deck" ref={deckRef}>
        <ul ref={railRef} tabIndex={0} aria-label="Quotes">
          {Array.from({ length: sets }, (_, set) =>
            testimonials.map((t) => (
              // The middle repeat is the real one.
              <li key={`${t.name}${set}`} aria-hidden={(sets > 1 && set !== 1) || undefined}>
                <Review
                  t={t}
                  label={label}
                  dupe={sets > 1 && set !== 1}
                  open={open.includes(t.name)}
                  toggle={() => setOpen(open.includes(t.name) ? open.filter((n) => n !== t.name) : [...open, t.name])}
                />
              </li>
            )),
          )}
        </ul>
        {sets > 1 && (
          <>
            <button className="turn" type="button" aria-label="Previous quote" onClick={() => move(-1)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                <path d="m15 5-7 7 7 7" />
              </svg>
            </button>
            <div className="dots">
              {testimonials.map((t, i) => (
                <button key={t.name} type="button" aria-label={`Quote ${i + 1} of ${count}: ${t.name}`} aria-current={i === at || undefined} onClick={() => move(i - at)} />
              ))}
            </div>
            <button className="turn" type="button" aria-label="Next quote" onClick={() => move(1)}>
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
