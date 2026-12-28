import deskFg from '../../assets/hero/desk-fg.webp'
import deskMap from '../../assets/hero/desk-map.webp'
import deskTv from '../../assets/hero/desk-tv.webp'
import mobFg from '../../assets/hero/mob-fg.webp'
import mobMap from '../../assets/hero/mob-map.webp'
import { heroScroll } from '../../hooks/heroScroll'
import type { Scene } from '../../hooks/useWind'

/** A breeze in the plants of the hero hill, weaker than in the footer. Hill and television stand still. */
const shader = (detail: boolean) => `
uniform sampler2D hill;
${detail ? 'uniform sampler2D detail;' : ''}
uniform float strength;

void main() {
  float l = lean(uv) * strength;
  // A plant that leans also comes down a little.
  vec2 from = uv - vec2(l * .0125 * uv.x / p.x, l * l * .002);
  vec4 c = texture(hill, from);
${
  detail
    ? `  // The sharper television with the grass around it. Same place as .detail in hero.css.
  vec2 d = (from - vec2(.385, .01786)) / vec2(.22, .60715);
  vec4 near = texture(detail, d);
  if (all(greaterThan(d, vec2(0.))) && all(lessThan(d, vec2(1.)))) c = near + c * (1. - near.a);`
    : ''
}
  c.rgb *= 1. + l * .06;
  color = c;
}`

/** Blows until the camera is well on its way (useHeroCamera); closer up only the still pictures are sharp enough. */
const strength = (host: HTMLElement) => {
  const { intro, camera } = heroScroll(host.closest<HTMLElement>('.hero')!)
  return intro < 0.3 ? 0 : 1 - Math.min(1, Math.max(0, (camera - 0.1) / 0.16))
}

const place: Scene['place'] = (set, host) => {
  const { clientWidth, clientHeight } = host.querySelector('canvas')!
  set('scale', clientWidth / clientHeight, 1)
}

export const HILL_WIDE: Scene = {
  shader: shader(true),
  pictures: { hill: deskFg, map: deskMap, detail: deskTv },
  place,
  strength,
}
export const HILL_TALL: Scene = {
  shader: shader(false),
  pictures: { hill: mobFg, map: mobMap },
  place,
  strength,
}
