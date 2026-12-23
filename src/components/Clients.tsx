import { clients, headings } from '../content/site'

export function Clients() {
  return (
    <section id="clients" aria-labelledby="hc">
      <h2 id="hc">{headings.clients}</h2>
      <div className="mq" tabIndex={0} role="group" aria-label="Client names. The list pauses while focused.">
        <ul id="mq">
          {/* Second set is a visual duplicate for the seamless loop. */}
          {[false, true].map((dupe) =>
            clients.map((c) => (
              <li key={`${c}${dupe}`} aria-hidden={dupe || undefined}>
                {c}
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  )
}
