import { useLayoutEffect, type RefObject } from 'react'
import { atPointer, maskAngle, onArc, TEASER } from './bow'
import { CLOUDY_UNTIL, heroScroll } from './heroScroll'

type Point = [x: number, y: number]
type Quad = [topLeft: Point, topRight: Point, bottomRight: Point, bottomLeft: Point]

/**
 * For each picture: its shape, where the four corners of the picture tube fall in it (0..1),
 * and the rainbow: height of its centre (0..1) and radius (in picture widths).
 */
const ART: Record<'wide' | 'tall', { ratio: number; bow: { y: number; r: number }; quad: Quad }> = {
  wide: { ratio: 2, bow: { y: 0.93, r: 0.411 }, quad: [[0.41016, 0.52979], [0.52142, 0.52723], [0.52142, 0.70892], [0.41016, 0.70343]] },
  tall: { ratio: 0.5, bow: { y: 0.8, r: 0.484 }, quad: [[0.25886, 0.61796], [0.55797, 0.61593], [0.55797, 0.73882], [0.25886, 0.73446]] },
}
const FILM_RATIO = 16 / 9
/** The film sits just behind the set, a little larger than the tube. */
const FILM_GROW = 1.05
/** How far the clouds are parted before scrolling, and how much further drawing the whole rainbow parts them. Same start in hero.css. */
const PARTED = { wide: 0.3, tall: 0.5 }
const PARTED_BY_DRAWING = 0.08
/** Milliseconds in which the rainbow covers most of the way to the pointer. */
const FOLLOW = 260

/** Smoothstep of `t` between `a` and `b`. */
const ramp = (t: number, a: number, b: number) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** The matrix that lays a w × h box onto any four corners. */
function lay(w: number, h: number, [a, b, c, d]: Quad) {
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], dx3 = a[0] - b[0] + c[0] - d[0]
  const dy1 = b[1] - c[1], dy2 = d[1] - c[1], dy3 = a[1] - b[1] + c[1] - d[1]
  const m = dx1 * dy2 - dx2 * dy1
  const u = (dx3 * dy2 - dx2 * dy3) / m
  const v = (dx1 * dy3 - dx3 * dy1) / m
  const cells = [
    (b[0] - a[0] + u * b[0]) / w, (b[1] - a[1] + u * b[1]) / w, 0, u / w,
    (d[0] - a[0] + v * d[0]) / h, (d[1] - a[1] + v * d[1]) / h, 0, v / h,
    0, 0, 1, 0,
    a[0], a[1], 0, 1,
  ]
  return `matrix3d(${cells.map((n) => +n.toFixed(9)).join(',')})`
}

/**
 * The hero opens on half-parted clouds with a small rainbow that the pointer or a swipe draws across the sky.
 * Scrolling parts the clouds, completes and grows the rainbow and raises the hill; then it moves the camera into the television until the film fills the screen.
 * Writes styles directly so scrolling never re-renders React. `still` (reduced motion) is a one-screen hero.
 */
export function useHeroCamera(ref: RefObject<HTMLElement | null>, still: boolean) {
  useLayoutEffect(() => {
    const hero = ref.current!
    const find = (selector: string) => hero.querySelector<HTMLElement>(selector)!
    const stage = find('.stage'), back = find('.back'), front = find('.front')
    const film = find('.film'), inner = find('.film-in'), bar = find('.filmbar')
    const copy = find('.copy'), hint = find('.hint'), shade = find('.shade')
    const clouds = find('.clouds'), bow = find('.bow'), spark = find('.spark')
    const opening = find('.opening')
    // Same query as the <source> and CSS switch, so geometry and picture always agree.
    const tall = window.matchMedia('(max-aspect-ratio: 9/10)')

    let vw = 0, vh = 0
    let quad: Quad, cx = 0, cy = 0, end = 1
    let last = ''
    /** Rainbow in the opening: centre and radius on the screen, size and shift against its place in the picture. */
    let bowX = 0, bowY = 0, bowR = 1, bowScale = 1, bowShift = 0
    /** The spark at the pointer, 0..1 along the arc, where it is heading, and the furthest it has been. */
    let at = 0, goal = TEASER, drawn = 0
    /** Pointer from the middle of the screen, -1..1, and its goal: the clouds lean away from it. */
    let lean = 0, leanGoal = 0

    const measure = () => {
      vw = stage.clientWidth
      vh = stage.clientHeight
      if (!vw || !vh) return
      const art = tall.matches ? ART.tall : ART.wide
      const w = Math.max(vw, vh * art.ratio)
      const h = w / art.ratio
      const left = (vw - w) / 2
      const top = vh - h
      quad = art.quad.map(([x, y]) => [left + x * w, top + y * h]) as Quad
      const [a, b, c, d] = quad
      cx = (a[0] + b[0] + c[0] + d[0]) / 4
      cy = (a[1] + b[1] + c[1] + d[1]) / 4
      end = Math.max(vw / Math.min(b[0] - a[0], c[0] - d[0]), vh / Math.min(d[1] - a[1], c[1] - b[1])) * 1.16
      const r = art.bow.r * w
      bowX = vw / 2
      bowR = tall.matches ? Math.min(vw * 0.42, vh * 0.3) : Math.min(vw * 0.29, vh * 0.5)
      bowY = tall.matches ? vh * 0.29 + bowR : Math.max(112, vh * 0.17) + bowR
      bowScale = bowR / r
      bowShift = bowY - (top + art.bow.y * h)
      bow.style.transformOrigin = `50% ${art.bow.y * 100}%`
      stage.style.setProperty('--bow-y', `${art.bow.y * 100}%`)
      const vars = { '--cw': w, '--ch': h, '--cl': left, '--ox': cx - left, '--oy': cy - top }
      for (const [name, value] of Object.entries(vars)) stage.style.setProperty(name, `${value}px`)
      last = ''
    }

    const draw = () => {
      if (!vw || !vh) return
      const { still, intro, camera: t } = heroScroll(hero)
      const now = `${intro} ${t} ${at} ${lean}`
      if (now === last) return
      last = now

      const rest = (tall.matches ? PARTED.tall : PARTED.wide) + PARTED_BY_DRAWING * drawn
      const parted = rest + (1 - rest) * ramp(intro, 0, 0.62)
      clouds.style.setProperty('--p', parted.toFixed(4))
      clouds.style.visibility = parted < 1 ? 'visible' : 'hidden'
      clouds.style.setProperty('--lean', lean.toFixed(4))
      const shown = Math.max(drawn, ramp(intro, 0.04, 0.45))
      const small = 1 - ramp(intro, 0.08, 0.6)
      bow.classList.toggle('whole', shown > 0.999 && !small)
      bow.style.setProperty('--small', small.toFixed(4))
      bow.style.setProperty('--drawn', `${(maskAngle(shown) + (shown > 0.999 ? 16 : 0)).toFixed(2)}deg`)
      // Stronger colour while it is small; the photograph's own light once it is behind the hill.
      bow.style.filter = small ? `brightness(${1 + 1.1 * small}) saturate(${1 + 0.9 * small})` : ''
      bow.style.transform = small ? `translate3d(0,${bowShift * small}px,0) scale(${1 + (bowScale - 1) * small})` : ''
      const [sx, sy] = onArc(at)
      spark.style.transform = `translate3d(${bowX + sx * bowR}px,${bowY + sy * bowR}px,0)`
      // Fades towards the feet of the arc, where there is nothing left to draw.
      spark.style.opacity = `${(1 - ramp(intro, 0, 0.08)) * ramp(at, 0.04, 0.12) * (1 - ramp(at, 0.86, 0.96))}`
      const open = 1 - ramp(intro, 0.06, 0.34)
      opening.style.opacity = `${open}`
      opening.style.transform = `translate3d(0,${(1 - open) * -48}px,0)`
      opening.style.visibility = open ? 'visible' : 'hidden'
      hero.classList.toggle('drawn', drawn > 0.999)
      /** How far the hill still is below its place. */
      const below = (1 - ramp(intro, 0.5, 1)) * vh * 0.62
      const arrived = ramp(intro, 0.78, 1)

      const z = ramp(t, 0.06, 0.74)
      const s = end ** z
      const px = (vw / 2 - cx) * z
      const py = (vh / 2 - cy) * z
      back.style.transform = front.style.transform = `translate3d(${px}px,${py}px,0) scale(${s})`
      if (below) front.style.transform = `translate3d(0,${below}px,0)`
      const set = 1 - ramp(z, 0.88, 0.985)
      front.style.opacity = `${set}`
      front.style.visibility = set ? 'visible' : 'hidden'

      // From the tube's corners to the corners of the screen.
      const e = ramp(z, 0.72, 1)
      const port: Quad = [[0, 0], [vw, 0], [vw, vh], [0, vh]]
      const q = quad.map(([x, y], i) => [
        (cx + px + (x - cx) * s * FILM_GROW) * (1 - e) + port[i][0] * e,
        (cy + py + below + (y - cy) * s * FILM_GROW) * (1 - e) + port[i][1] * e,
      ]) as Quad
      film.style.transform = lay(vw, vh, q)
      // Cover-fit the 16:9 film in the current shape.
      const qw = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])
      const qh = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])
      const fit = Math.max(qw, qh * FILM_RATIO)
      inner.style.transform = `scale(${fit / qw},${fit / FILM_RATIO / qh})`
      film.style.setProperty('--glass', (1 - ramp(z, 0.35, 0.85)).toFixed(3))

      const text = 1 - ramp(t, 0.03, 0.2)
      copy.style.opacity = `${text * arrived}`
      shade.style.opacity = `${Math.max(open, text * arrived)}`
      copy.style.transform = `translate3d(0,${(1 - text) * -40 + (1 - arrived) * 40}px,0)`
      copy.style.pointerEvents = arrived > 0.5 ? '' : 'none'
      hint.style.opacity = `${Math.max(1 - ramp(intro, 0, 0.2), text * arrived)}`
      hero.classList.toggle('cloudy', intro < CLOUDY_UNTIL)
      hero.classList.toggle('full', text === 0)
      const controls = still ? 1 : ramp(t, 0.74, 0.84)
      bar.style.opacity = `${controls}`
      bar.style.visibility = controls > 0.02 ? 'visible' : 'hidden'
    }

    const refresh = () => {
      measure()
      draw()
    }
    let frame = 0
    const onScroll = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        draw()
      })
    }

    // The rainbow follows the pointer. The loop runs only until it has caught up.
    let following = 0, before = 0
    const follow = (time: number) => {
      const k = 1 - Math.exp(-Math.min(64, time - before) / FOLLOW)
      before = time
      at += (goal - at) * k
      lean += (leanGoal - lean) * k
      const there = Math.abs(goal - at) < 0.0006 && Math.abs(leanGoal - lean) < 0.002
      if (there) at = goal
      drawn = Math.max(drawn, at)
      draw()
      following = there ? 0 : requestAnimationFrame(follow)
    }
    const start = () => {
      if (following) return
      before = performance.now()
      following = requestAnimationFrame(follow)
    }
    const onPointer = (e: PointerEvent) => {
      if (heroScroll(hero).intro > 0.3) return
      goal = atPointer((e.clientX - bowX) / bowR)
      leanGoal = (e.clientX / vw) * 2 - 1
      start()
    }

    refresh()
    if (!still) {
      start()
      hero.addEventListener('pointermove', onPointer)
      hero.addEventListener('pointerdown', onPointer)
    }
    film.style.visibility = 'visible'
    const resize = new ResizeObserver(refresh)
    resize.observe(stage)
    window.addEventListener('scroll', onScroll, { passive: true })
    // Keyboard focus on a button that is still behind the clouds: go to where it shows.
    const onFocus = () => {
      const { intro, start } = heroScroll(hero)
      if (intro < 1) window.scrollTo(0, start)
    }
    copy.addEventListener('focusin', onFocus)
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', onScroll)
      copy.removeEventListener('focusin', onFocus)
      hero.removeEventListener('pointermove', onPointer)
      hero.removeEventListener('pointerdown', onPointer)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(following)
    }
  }, [ref, still])
}
