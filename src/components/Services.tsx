import { useRef, type CSSProperties } from 'react'
import { services } from '../content/site'
import { useDragScroll } from '../hooks/useDragScroll'

export function Services() {
  const railRef = useRef<HTMLDivElement>(null)
  useDragScroll(railRef)

  return (
    <section className="sec" id="services" aria-labelledby="v6-svc" style={{ paddingBottom: 72 }}>
      <div className="wrap svc-head" data-rv="">
        <h2 className="h2" id="v6-svc" style={{ maxWidth: '20ch' }}>
          Our services are like a rainbow — colourful, vibrant and full of possibilities.
        </h2>
        <a className="ulink" href="#contact">
          <span>Start a project</span>
        </a>
      </div>
      <div
        ref={railRef}
        className="rail"
        data-cursor="Drag"
        data-rv=""
        tabIndex={0}
        role="group"
        aria-label="Services, scroll sideways"
      >
        {services.map((s) => (
          <article
            key={s.title}
            className="scard"
            style={{ '--tint': s.tint, '--bp': s.bgPos, '--bs': s.bgSize } as CSSProperties}
          >
            <div className="scard-pic" />
            <div className="scard-tint" aria-hidden="true" />
            <div className="scard-shade" aria-hidden="true" />
            <div className="scard-in">
              <div>
                <h3>{s.title}</h3>
                <p>{s.line}</p>
              </div>
              <ul className="chips">
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
