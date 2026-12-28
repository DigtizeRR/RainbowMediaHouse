import deskFg from '../../assets/hero/desk-fg.webp'
import deskTv from '../../assets/hero/desk-tv.webp'
import mobFg from '../../assets/hero/mob-fg.webp'
import { heroScroll } from '../../hooks/heroScroll'
import type { Scene } from '../../hooks/useWind'

/** The hill of the hero in a light breeze, about three quarters as strong as in the footer. The television stands still. */
const shader = (detail: boolean) => `
uniform sampler2D hill;
${detail ? 'uniform sampler2D detail;' : ''}
uniform vec4 set;         // the television in the picture: left, top, right, bottom, 0..1
uniform float strength;

void main() {
  float ratio = p.x / uv.x;
  // Nothing moves on the television; around it the grass moves more with distance.
  vec2 off = max(max(set.xy - uv, uv - set.zw), 0.) * vec2(ratio, 1.);
  float free = smoothstep(0., .12, length(off)) * smoothstep(0., .04, min(uv.x, 1. - uv.x)) * strength;
  float lean = w * free;
  vec2 from = uv - vec2(lean * .022 / ratio, abs(lean) * lean * .004);
  vec4 c = texture(hill, from);
${
  detail
    ? `  // The sharper television with the grass around it. Same place as .detail in hero.css.
  vec2 d = (from - vec2(.385, .01786)) / vec2(.22, .60715);
  vec4 near = texture(detail, d);
  if (all(greaterThan(d, vec2(0.))) && all(lessThan(d, vec2(1.)))) c = near + c * (1. - near.a);`
    : ''
}
  c.rgb *= 1. + (w - .4) * .1 * free;
  color = c;
}`

/** Blows until the camera is well on its way (useHeroCamera); closer up only the still pictures are sharp enough. */
const strength = (host: HTMLElement) => {
  const { intro, camera } = heroScroll(host.closest<HTMLElement>('.hero')!)
  return intro < 0.3 ? 0 : 1 - Math.min(1, Math.max(0, (camera - 0.1) / 0.16))
}

/** The grass moves less than a quarter of a pixel in this time. Half the work, and the rest of the hero keeps up. */
const EVERY = 1000 / 30

/** `set`: the television. */
const place =
  (...set: number[]): Scene['place'] =>
  (uniform, host) => {
    const { clientWidth, clientHeight } = host.querySelector('canvas')!
    uniform('scale', clientWidth / clientHeight, 1)
    uniform('set', ...set)
  }

export const HILL_WIDE: Scene = {
  shader: shader(true),
  samplers: ['hill', 'detail'],
  pictures: [deskFg, deskTv],
  place: place(0.4, 0.09, 0.595, 0.54),
  strength,
  every: EVERY,
}
export const HILL_TALL: Scene = {
  shader: shader(false),
  samplers: ['hill'],
  pictures: [mobFg],
  place: place(0.235, 0.11, 0.75, 0.485),
  strength,
  every: EVERY,
}
