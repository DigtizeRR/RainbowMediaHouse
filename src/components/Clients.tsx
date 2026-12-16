import { clients } from '../content/site'

export function Clients() {
  return (
    <section className="clients" aria-labelledby="v6-cl">
      <div className="wrap" data-rv="">
        <p className="label">Our clients</p>
        <h2 className="h2" id="v6-cl" style={{ marginTop: 16, maxWidth: '22ch' }}>
          Some friends we have made while working together.
        </h2>
      </div>
      <div className="mq" tabIndex={0} role="group" aria-label="Client names. The list pauses while focused.">
        <div className="mq-track">
          {/* Second set is a visual duplicate for the seamless loop. */}
          {[false, true].map((dupe) => (
            <ul key={String(dupe)} className="mq-set" aria-hidden={dupe || undefined}>
              {clients.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
