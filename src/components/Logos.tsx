import type { Content } from '../content/schema'

type Props = { clients: Content['clients']; label: string; /** Runs the other way. */ back?: boolean }

/** An endless row of client logos. It pauses under the pointer and while focused. */
export function Logos({ clients, label, back }: Props) {
  return (
    <div className={back ? 'mq back' : 'mq'} tabIndex={0} role="group" aria-label={`${label}. The row pauses while focused.`}>
      <ul style={{ '--n': clients.length }}>
        {/* Second set is a visual duplicate for the seamless loop. */}
        {[false, true].map((dupe) =>
          clients.map((c) => (
            <li key={`${c.name}${dupe}`} aria-hidden={dupe || undefined}>
              <img src={c.logo.src} alt={c.logo.alt || c.name} width="180" height="135" loading="lazy" />
            </li>
          )),
        )}
      </ul>
    </div>
  )
}
