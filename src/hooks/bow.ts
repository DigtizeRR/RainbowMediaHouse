/** The rainbow is drawn along its arc from the left foot (0) to the right foot (1). Angles in degrees, 0 = left horizon. */
const FROM = -12
const SPAN = 204

/** How much of the arc the visitor finds already drawn. */
export const TEASER = 0.46

/** Angle for the conic mask in hero.css, which starts at the left foot. */
export const maskAngle = (drawn: number) => drawn * SPAN

/** Where the arc is at `at` (0..1), from its centre, in radii. */
export function onArc(at: number): [x: number, y: number] {
  const angle = ((FROM + at * SPAN) * Math.PI) / 180
  return [-Math.cos(angle), -Math.sin(angle)]
}

/** The part of the arc above a horizontal position `x`, in radii from the centre. Past the right end is all of it. */
export function atPointer(x: number) {
  if (x >= 0.96) return 1
  const angle = (Math.acos(-Math.max(-1, x)) * 180) / Math.PI
  return (angle - FROM) / SPAN
}
