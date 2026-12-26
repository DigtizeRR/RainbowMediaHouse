import { Work } from '../components/Work'
import { WorkClips } from '../components/WorkClips'
import type { PropsOf } from '../site/view'

export function WorkPage({ workPage, work, featured }: PropsOf<'work'>) {
  return (
    <>
      <WorkClips {...workPage.top} work={featured} />
      <Work work={work} />
    </>
  )
}
