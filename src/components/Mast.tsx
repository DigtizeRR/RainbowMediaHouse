import type { ReactNode } from 'react'
import { Arch } from './Arch'
import { Words } from './Words'

type Props = {
  title: string
  lead?: string
  back?: { href: string; label: string }
  /** Longer titles, such as blog posts, get smaller type. */
  long?: boolean
  children?: ReactNode
}

/** Coloured top of an inner page. Colours come from the page's ground (`--c`, `--t`). */
export function Mast({ title, lead, back, long, children }: Props) {
  return (
    <div className={long ? 'mast long' : 'mast'}>
      <Arch />
      {back && (
        <a className="back" href={back.href}>
          {back.label}
        </a>
      )}
      <div>
        <h1>
          <Words text={title} />
        </h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </div>
  )
}
