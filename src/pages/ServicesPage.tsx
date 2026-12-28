import { Mast } from '../components/Mast'
import { Services } from '../components/Services'
import type { PropsOf } from '../site/view'

export function ServicesPage({ servicesPage, services }: PropsOf<'services'>) {
  return (
    <>
      <Mast {...servicesPage.top} />
      <Services services={services} page={servicesPage} />
    </>
  )
}
