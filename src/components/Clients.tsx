import type { Content } from '../content/schema'

export function Clients({ heading, clients }: { heading: string; clients: Content['clients'] }) {
  return (
    <section id="clients" aria-labelledby="hc">
      <h2 id="hc">{heading}</h2>
      <div className="mq" tabIndex={0} role="group" aria-label="Client logos. The row pauses while focused.">
        <ul id="mq" style={{ '--n': clients.length }}>
          {/* Second set is a visual duplicate for the seamless loop. */}
          {[false, true].map((dupe) =>
            clients.map((c) => (
              <li key={`${c.name}${dupe}`} aria-hidden={dupe || undefined}>
                <img src={c.logo.src} alt={c.logo.alt || c.name} width="180" height="135" loading="lazy" />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  )
}
