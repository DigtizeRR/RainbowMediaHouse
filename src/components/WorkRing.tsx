import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { WorkCard } from '../site/view'
import { Words } from './Words'

const PICTURES = 8
const DEGREES_PER_SECOND = 14
/** Extra turn per pixel scrolled, and turn per pixel dragged. */
const PER_SCROLLED = 0.09
const PER_DRAGGED = 0.28

type Props = { title: string; lead?: string; work: WorkCard[] }

/**
 * Top of the Work page: project covers on a slowly turning ring in front of the title.
 * It turns faster with the scroll and can be dragged. Every project is listed below as well, so to
 * assistive technology the ring is decoration. Writes styles directly, so turning never re-renders React.
 */
export function WorkRing({ title, lead, work }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const shown = work.slice(0, PICTURES)

  useEffect(() => {
    const stage = stageRef.current!
    const ring = ringRef.current!
    const panels = [...ring.children] as HTMLElement[]
    const step = 360 / panels.length
    const turning = !paused && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let angle = Number(ring.dataset.angle ?? 0)
    let frame = 0
    let last = 0
    let scrolled = window.scrollY
    let grabbed: number | undefined
    let moved = 0

    const draw = () => {
      ring.dataset.angle = `${angle}`
      ring.style.transform = `translateZ(calc(var(--r)*-1)) rotateY(${angle}deg)`
      // Pictures get darker towards the back.
      panels.forEach((p, i) => p.style.setProperty('--far', ((1 - Math.cos(((angle + i * step) * Math.PI) / 180)) / 2).toFixed(3)))
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const seconds = Math.min(0.1, (now - last) / 1000)
      last = now
      const by = window.scrollY - scrolled
      scrolled = window.scrollY
      if (grabbed !== undefined) return
      angle -= DEGREES_PER_SECOND * seconds + by * PER_SCROLLED
      draw()
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && turning) frame = requestAnimationFrame(tick)
    })

    const grab = (e: PointerEvent) => {
      if (e.button) return
      grabbed = e.clientX
      moved = 0
    }
    const drag = (e: PointerEvent) => {
      if (grabbed === undefined) return
      const by = e.clientX - grabbed
      grabbed = e.clientX
      moved += Math.abs(by)
      angle += by * PER_DRAGGED
      draw()
    }
    const drop = () => {
      grabbed = undefined
    }
    // The end of a drag is not a click on a project.
    const click = (e: MouseEvent) => {
      if (moved > 6) e.preventDefault()
    }

    draw()
    io.observe(stage)
    stage.addEventListener('pointerdown', grab)
    stage.addEventListener('click', click)
    window.addEventListener('pointermove', drag, { passive: true })
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointerdown', grab)
      stage.removeEventListener('click', click)
      window.removeEventListener('pointermove', drag)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', drop)
    }
  }, [paused])

  return (
    <div className="mast ringed">
      <div className="orbit" ref={stageRef} aria-hidden="true" style={{ '--n': shown.length } as CSSProperties}>
        <div className="ring" ref={ringRef}>
          {shown.map((p, i) => (
            <a key={p.slug} href={`/work/${p.slug}/`} tabIndex={-1} draggable={false} style={{ '--i': i }}>
              <img src={p.cover.src} alt="" width="1080" height="1080" draggable={false} />
            </a>
          ))}
        </div>
      </div>
      <div>
        <h1 style={{ '--chars': title.length }}>
          <Words text={title} />
        </h1>
        <div className="under">
          {lead && <p className="lead">{lead}</p>}
          <button className="btn" type="button" onClick={() => setPaused(!paused)}>
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
    </div>
  )
}
