import { Work } from '../components/Work'
import { WorkRing } from '../components/WorkRing'
import type { PropsOf } from '../site/view'

export function WorkPage({ workPage, work }: PropsOf<'work'>) {
  return (
    <>
      <WorkRing {...workPage.top} work={work} />
      <Work work={work} />
    </>
  )
}
