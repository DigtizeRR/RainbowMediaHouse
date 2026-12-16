import type { CSSProperties, ReactNode } from 'react'

// Experiment names and copy are not confirmed (docs/CONTENT.md); previews are the reference illustrations.
const tiles: ReactNode[] = [
  <svg key="arcs" viewBox="0 0 320 200" fill="none">
    <path d="M70 170 A90 90 0 0 1 250 170" stroke="#C93C1E" strokeWidth="14" />
    <path d="M92 170 A68 68 0 0 1 228 170" stroke="#F2B11F" strokeWidth="14" />
    <path d="M114 170 A46 46 0 0 1 206 170" stroke="#2B47D0" strokeWidth="14" />
    <path d="M40 170 H280" stroke="#EAE1D1" strokeWidth="2" />
  </svg>,
  <svg key="circles" viewBox="0 0 320 200">
    <circle cx="124" cy="100" r="52" fill="#1C7A52" />
    <circle cx="196" cy="100" r="52" fill="#F2B11F" fillOpacity=".9" />
    <path d="M40 170 H280" stroke="#EAE1D1" strokeWidth="2" />
  </svg>,
  <svg key="squares" viewBox="0 0 320 200">
    <rect x="88" y="52" width="64" height="64" rx="8" fill="#5E40C4" />
    <rect x="128" y="84" width="64" height="64" rx="8" fill="#C8336A" />
    <rect x="168" y="52" width="64" height="64" rx="8" fill="#2B47D0" />
    <path d="M40 170 H280" stroke="#EAE1D1" strokeWidth="2" />
  </svg>,
]

export function AiLab() {
  return (
    <section className="lab sec" id="ai-lab" data-sec="ai-lab" aria-labelledby="v6-lab">
      <div className="wrap">
        <div data-rv="">
          <p className="label">Experiments</p>
          <h2 className="h2" id="v6-lab" style={{ marginTop: 16 }}>
            AI Lab
          </h2>
        </div>
        <div className="tiles" tabIndex={0} role="group" aria-label="AI Lab experiments">
          {tiles.map((art, i) => (
            <article key={i} className="tile" data-rv="" style={{ '--rd': `${i * 0.1}s` } as CSSProperties}>
              <div className="tile-pv" aria-hidden="true">
                {art}
              </div>
              <p className="meta">Experiment {String(i + 1).padStart(2, '0')} · Year TBC</p>
              <p className="ph">
                <b>Placeholder</b>Experiment name and one-line description to be confirmed.
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
