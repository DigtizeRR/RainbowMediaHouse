import { Mast } from '../components/Mast'
import { Work } from '../components/Work'
import type { PropsOf } from '../site/view'

export function WorkPage({ workPage, work }: PropsOf<'work'>) {
  return (
    <>
      <Mast {...workPage.top} />
      <Work work={work} />
    </>
  )
}
