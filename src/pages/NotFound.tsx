import { Mast } from '../components/Mast'
import type { PropsOf } from '../site/view'

export function NotFound({ notFound: { title, lead, button } }: PropsOf<'notFound'>) {
  return (
    <Mast title={title} lead={lead}>
      <a className="btn" href="/">
        {button}
      </a>
    </Mast>
  )
}
