import type { ReactNode } from 'react'

export function Clients({ heading, names, children }: { heading: string; names: string[]; children?: ReactNode }) {
  return (
    <section id="clients" aria-labelledby="hc">
      <h2 id="hc">{heading}</h2>
      <div className="mq" tabIndex={0} role="group" aria-label="Client names. The list pauses while focused.">
        <ul id="mq" style={{ '--n': names.length }}>
          {/* Second set is a visual duplicate for the seamless loop. */}
          {[false, true].map((dupe) =>
            names.map((c) => (
              <li key={`${c}${dupe}`} aria-hidden={dupe || undefined}>
                {c}
              </li>
            )),
          )}
        </ul>
      </div>
      {children}
    </section>
  )
}
