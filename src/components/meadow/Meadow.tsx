import { useRef } from 'react'
import body from '../../assets/meadow/body.avif'
import bodySmall from '../../assets/meadow/body-small.avif'
import far from '../../assets/meadow/far.avif'
import near from '../../assets/meadow/near.avif'
import plants from '../../assets/meadow/plants.avif'
import plantsSmall from '../../assets/meadow/plants-small.avif'
import plans from '../../assets/meadow/plans.json'
import { useMedia } from '../../hooks/useReducedMotion'
import { useDrawing, type Source } from '../../hooks/useWind'
import { createField, type Plan } from './field'

const FILES: Record<string, string> = { body, bodySmall, far, near, plants, plantsSmall }

function source(plan: Plan): Source {
  const names = [...plan.grounds.map((g) => g.picture), plan.picture]
  return {
    pictures: names.map((name) => FILES[name]),
    create: (host, pictures) => createField(host, plan, Object.fromEntries(names.map((name, i) => [name, pictures[i]]))),
    still: true,
  }
}
const WIDE = { back: source(plans.back), front: source(plans.front) }
const SMALL = { back: source(plans.backSmall), front: source(plans.frontSmall) }
const PHONE = '(max-width: 600px)'

/**
 * A meadow in the wind. The back row stands behind the card: far field, grass and flowers. `front` stands before it: a few
 * stems across its lower edge and large, blurred plants at the sides. Made by scripts/meadow/.
 */
export function Meadow({ front = false }: { front?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const set = useMedia(PHONE) ? SMALL : WIDE
  useDrawing(ref, front ? set.front : set.back)
  return (
    <div ref={ref} className={front ? 'meadow fore' : 'meadow'} aria-hidden="true">
      {!front && (
        <picture>
          <source media={PHONE} srcSet={bodySmall} />
          <source srcSet={body} />
          {/* No src: React sets it again after loading, and phones would then fetch the wide picture too. */}
          <img alt="" loading="lazy" />
        </picture>
      )}
    </div>
  )
}
