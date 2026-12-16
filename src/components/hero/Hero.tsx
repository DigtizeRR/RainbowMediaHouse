import { far, near, type CloudLayers } from './cloudData'

const FILTERS = [
  { id: 'v6c-back', freq: 0.011, octaves: 4, seed: 3, blur: 16, scale: 110 },
  { id: 'v6c-mid', freq: 0.012, octaves: 5, seed: 8, blur: 9, scale: 95 },
  { id: 'v6c-front', freq: 0.014, octaves: 5, seed: 21, blur: 6, scale: 80 },
]

function CloudSvg({ layers }: { layers: CloudLayers }) {
  const groups = [
    { key: 'back', fill: '#C93C1E', opacity: 0.16, filter: 'v6c-back', ellipses: layers.back },
    { key: 'mid', fill: '#EAE1D1', opacity: undefined, filter: 'v6c-mid', ellipses: layers.mid },
    { key: 'front', fill: '#FBF8F2', opacity: undefined, filter: 'v6c-front', ellipses: layers.front },
  ]
  return (
    <svg viewBox="0 0 1200 300">
      {groups.map((g) => (
        <g key={g.key} fill={g.fill} fillOpacity={g.opacity} filter={`url(#${g.filter})`}>
          {g.ellipses.map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} />
          ))}
        </g>
      ))}
    </svg>
  )
}

/** Two identical SVGs side by side; the strip slides -50% and loops seamlessly. */
function Strip({ name, layers }: { name: string; layers: CloudLayers }) {
  return (
    <div className={`strip ${name}`}>
      <CloudSvg layers={layers} />
      <CloudSvg layers={layers} />
    </div>
  )
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="v6-h1">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <defs>
          {FILTERS.map((f) => (
            <filter key={f.id} id={f.id} x="-20%" y="-60%" width="140%" height="220%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency={f.freq} numOctaves={f.octaves} seed={f.seed} result="n" />
              <feGaussianBlur in="SourceGraphic" stdDeviation={f.blur} result="b" />
              <feDisplacementMap in="b" in2="n" scale={f.scale} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
        </defs>
      </svg>
      <div className="hero-bg" role="img" aria-label="A translucent rainbow arching over golden-hour clouds" />
      <div className="hero-clouds" aria-hidden="true">
        <Strip name="far" layers={far} />
        <Strip name="near" layers={near} />
      </div>
      <div className="hero-fade" aria-hidden="true" />
      <div className="hero-txt">
        <h1 className="hero-h rise" id="v6-h1">
          <span>
            A little <em>colour.</em>
          </span>{' '}
          <span>A different perspective.</span>
        </h1>
        <p className="hero-sub rise" style={{ animationDelay: '.1s' }}>
          Brands, campaigns and films. Made to move people.
        </p>
        <div className="hero-cta rise" style={{ animationDelay: '.2s' }}>
          <a className="btn btn-ink" href="#work">
            Explore our work
          </a>
          {/* Film not supplied yet (docs/CONTENT.md). */}
          <button className="btn btn-line" type="button" aria-describedby="v6-film">
            <svg width="11" height="12" viewBox="0 0 11 12" aria-hidden="true">
              <path d="M1 1l9 5-9 5z" fill="currentColor" />
            </svg>
            Play our film
          </button>
          <span className="sr" id="v6-film">
            Film to be supplied
          </span>
        </div>
      </div>
      <div className="hero-foot">
        <div>
          <p className="cap">Independent creative studio</p>
          <p>Human insight. New possibilities.</p>
        </div>
        <a className="cue" href="#services">
          <i aria-hidden="true">
            <svg width="14" height="16" viewBox="0 0 14 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M7 1v13M1.5 8.5L7 14l5.5-5.5" />
            </svg>
          </i>
          <span>Scroll to explore</span>
        </a>
      </div>
    </section>
  )
}
