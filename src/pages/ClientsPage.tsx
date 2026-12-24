import { Mast } from '../components/Mast'
import { Testimonials } from '../components/Testimonials'
import type { PropsOf } from '../site/view'

export function ClientsPage({ clientsPage, clients, testimonials }: PropsOf<'clients'>) {
  return (
    <>
      <Mast {...clientsPage.top} />
      <section aria-label="Client logos">
        <ul className="wall">
          {clients.map((c) => (
            <li key={c.name}>
              <img src={c.logo.src} alt={c.logo.alt || c.name} loading="lazy" />
            </li>
          ))}
        </ul>
      </section>
      <Testimonials heading={clientsPage.testimonialsHeading} testimonials={testimonials} />
    </>
  )
}
