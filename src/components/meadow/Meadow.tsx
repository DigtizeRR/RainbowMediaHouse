import { useRef } from 'react'
import sky from '../../assets/hero/desk-sky.webp'
import body from '../../assets/meadow/body.avif'
import bodyQuick from '../../assets/meadow/body-quick.avif'
import bodySmall from '../../assets/meadow/body-small.avif'
import bodySmallQuick from '../../assets/meadow/body-small-quick.avif'
import far from '../../assets/meadow/far.avif'
import farQuick from '../../assets/meadow/far-quick.avif'
import near from '../../assets/meadow/near.avif'
import nearQuick from '../../assets/meadow/near-quick.avif'
import plants from '../../assets/meadow/plants.avif'
import plantsQuick from '../../assets/meadow/plants-quick.avif'
import plantsSmall from '../../assets/meadow/plants-small.avif'
import plantsSmallQuick from '../../assets/meadow/plants-small-quick.avif'
import still from '../../assets/meadow/still.avif'
import stillSmall from '../../assets/meadow/still-small.avif'
import plans from '../../assets/meadow/plans.json'
import { useMedia } from '../../hooks/useReducedMotion'
import { useDrawing, type Source } from '../../hooks/useWind'
import { createField, type Plan, type Wind } from './field'

const FILES: Record<string, string> = { body, bodySmall, far, near, plants, plantsSmall }
/** A third as wide (scripts/meadow/quick.py): decoded in a fraction of the time, so sky, grass and flowers can show at once. */
const QUICK: Record<string, string> = {
  body: bodyQuick,
  bodySmall: bodySmallQuick,
  far: farQuick,
  near: nearQuick,
  plants: plantsQuick,
  plantsSmall: plantsSmallQuick,
}

const BREEZE: Wind = { reach: 1, pace: 1 }
/** Phones draw the meadow at 60% of its size, and the movement with it: this makes up for it. */
const PHONE_BREEZE: Wind = { reach: 1.75, pace: 1.3 }

/** Shows the still picture, flowers included, once it is decoded: the sky waits for it (sections.css). */
async function showStill(host: HTMLElement) {
  const picture = host.querySelector('img')
  if (picture) {
    picture.loading = 'eager'
    await picture.decode().catch(() => {})
  }
  if (!host.classList.contains('drawn')) host.classList.add('bare')
}

/** Sky, field and flowers show together (sections.css), so each row also waits for the sky. Loaded a few screens ahead. */
function source(plan: Plan, wind: Wind): Source {
  const names = [...plan.grounds.map((g) => g.picture), plan.picture]
  return {
    pictures: names.map((name) => FILES[name]),
    quick: [...names.map((name) => QUICK[name]), sky],
    ahead: '2500px',
    failed: showStill,
    create: (host, pictures) => createField(host, plan, wind, names, pictures.slice(0, names.length)),
    still: true,
  }
}
const WIDE = { back: source(plans.back, BREEZE), front: source(plans.front, BREEZE) }
const SMALL = { back: source(plans.backSmall, PHONE_BREEZE), front: source(plans.frontSmall, PHONE_BREEZE) }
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
          <source media={PHONE} srcSet={stillSmall} />
          <source srcSet={still} />
          {/* No src: React sets it again after loading, and phones would then fetch the wide picture too. */}
          <img alt="" loading="lazy" />
        </picture>
      )}
    </div>
  )
}
