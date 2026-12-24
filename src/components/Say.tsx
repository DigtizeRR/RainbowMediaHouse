import type { ReactNode } from 'react'
import { Words } from './Words'

/** A large statement whose words light up while it scrolls through the screen. */
export function Say({ label, text, children }: { label?: string; text: string; children?: ReactNode }) {
  return (
    <section className="say">
      {label && <h2 className="label">{label}</h2>}
      <p className="lit">
        <Words text={text} />
      </p>
      {children}
    </section>
  )
}
