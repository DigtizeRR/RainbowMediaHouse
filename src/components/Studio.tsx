import type { CSSProperties } from 'react'
import { ArrowUpRight } from './icons'

/** Disciplines from the statement, each underlined in a rainbow band colour. */
const disciplines = [
  { word: 'branding', color: 'var(--red)' },
  { word: 'design', color: 'var(--blue)' },
  { word: 'content', color: 'var(--green)' },
  { word: 'strategy', color: 'var(--sun)' },
]

/** Concentric rainbow bands, outermost first. */
const bands = ['var(--red)', 'var(--sun)', 'var(--green)', 'var(--blue)', 'var(--violet)']

export function Studio() {
  return (
    <section className="sec state" id="studio" data-sec="studio" aria-labelledby="v6-st">
      <div className="wrap">
        <div className="state-top" data-rv="">
          <p className="label">The studio</p>
          <span className="state-idx" aria-hidden="true">
            04
          </span>
        </div>
        <div className="state-grid">
          <p className="big" id="v6-st" data-rv="">
            We sprinkle creativity and magic in your brand’s journey through{' '}
            {disciplines.map((d, i) => (
              <span key={d.word}>
                <span className="hl" style={{ '--c': d.color, '--hd': `${0.3 + i * 0.12}s` } as CSSProperties}>
                  {d.word}
                </span>
                {i < disciplines.length - 2 ? ', ' : i === disciplines.length - 2 ? ', and ' : '.'}
              </span>
            ))}
          </p>
          <svg className="state-arc" data-rv="" viewBox="0 0 240 128" fill="none" aria-hidden="true">
            {bands.map((c, i) => {
              const r = 110 - i * 18
              return (
                <path
                  key={c}
                  d={`M${120 - r} 120 A${r} ${r} 0 0 1 ${120 + r} 120`}
                  pathLength={1}
                  stroke={c}
                  strokeWidth="14"
                  strokeLinecap="round"
                  style={{ '--ad': `${0.2 + i * 0.1}s` } as CSSProperties}
                />
              )
            })}
          </svg>
        </div>
        <div className="state-more" data-rv="" style={{ '--rd': '.1s' } as CSSProperties}>
          <p>We’re not afraid to push boundaries and take risks. Let’s create some magic together!</p>
          <a className="btn btn-ink" href="#contact">
            Start a project <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  )
}
