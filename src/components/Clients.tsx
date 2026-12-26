import type { Content } from '../content/schema'
import { Logos } from './Logos'

export function Clients({ heading, clients }: { heading: string; clients: Content['clients'] }) {
  return (
    <section id="clients" aria-labelledby="hc">
      <h2 id="hc">{heading}</h2>
      <Logos clients={clients} label="Client logos" />
    </section>
  )
}
