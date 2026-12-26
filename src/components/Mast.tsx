import type { ReactNode } from 'react'
import { Words } from './Words'

type Props = {
  title: string
  lead?: string
  back?: { href: string; label: string }
  children?: ReactNode
}

/** Top of an inner page: the title in the middle of the pale clouds. */
export function Mast({ title, lead, back, children }: Props) {
  return (
    <div className="mast">
      {back && (
        <a className="back" href={back.href}>
          {back.label}
        </a>
      )}
      <h1>
        <Words text={title} />
      </h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </div>
  )
}
