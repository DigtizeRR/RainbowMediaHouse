import { Mast } from '../components/Mast'
import { Process } from '../components/Process'
import { Services } from '../components/Services'
import type { PropsOf } from '../site/view'

export function ServicesPage({ servicesPage, services, process }: PropsOf<'services'>) {
  return (
    <>
      <Mast {...servicesPage.top} />
      <Services services={services} taglines={servicesPage.taglines} ask={servicesPage.ask} />
      <Process process={process} />
    </>
  )
}
