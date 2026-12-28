import deskFg from '../../assets/hero/desk-fg.webp'
import deskTv from '../../assets/hero/desk-tv.webp'
import mobFg from '../../assets/hero/mob-fg.webp'
import { heroScroll } from '../../hooks/heroScroll'
import type { Scene } from '../../hooks/useWind'

/** The hill of the hero in a light breeze, about half as strong as in the footer. The television stands still. */
const shader = (detail: boolean) => `
uniform sampler2D hill;
${detail ? 'uniform sampler2D detail;' : ''}
uniform vec4 set;         // the television in the picture: left, top, right, bottom, 0..1
uniform float strength;

void main() {
  vec2 uv = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;
  float ratio = size.x / size.y;
  vec2 p = vec2(uv.x * ratio, uv.y);
  // Nothing moves on the television; around it the grass moves more with distance.
  vec2 off = max(max(set.xy - uv, uv - set.zw), 0.) * vec2(ratio, 1.);
  float free = smoothstep(0., .16, length(off)) * smoothstep(0., .04, min(uv.x, 1. - uv.x)) * strength;
  float w = wind(p);
  float lean = w * free;
  uv -= vec2(lean * .013 / ratio, abs(lean) * lean * .002);
  vec4 c = texture(hill, uv);
${
  detail
    ? `  // The sharper television with the grass around it. Same place as .detail in hero.css.
  vec2 d = (uv - vec2(.385, .01786)) / vec2(.22, .60715);
  vec4 near = texture(detail, d);
  if (all(greaterThan(d, vec2(0.))) && all(lessThan(d, vec2(1.)))) c = near + c * (1. - near.a);`
    : ''
}
  c.rgb *= 1. + (w - .4) * .05 * free;
  color = c;
}`

/** Calm again before the camera moves (useHeroCamera), so the zoom shows the still, sharp pictures. */
const strength = (host: HTMLElement) => {
  const { intro, camera } = heroScroll(host.closest<HTMLElement>('.hero')!)
  return intro < 0.3 ? 0 : 1 - Math.min(1, camera / 0.06)
}

export const HILL_WIDE: Scene = {
  shader: shader(true),
  samplers: ['hill', 'detail'],
  pictures: [deskFg, deskTv],
  place: (set) => set('set', 0.4, 0.09, 0.595, 0.54),
  strength,
}
export const HILL_TALL: Scene = {
  shader: shader(false),
  samplers: ['hill'],
  pictures: [mobFg],
  place: (set) => set('set', 0.235, 0.11, 0.75, 0.485),
  strength,
}
