import deskFg from '../../assets/hero/desk-fg.webp'
import deskMap from '../../assets/hero/desk-map.webp'
import deskTv from '../../assets/hero/desk-tv.webp'
import mobFg from '../../assets/hero/mob-fg.webp'
import mobMap from '../../assets/hero/mob-map.webp'
import { heroScroll } from '../../hooks/heroScroll'
import type { Scene } from '../../hooks/useWind'

/**
 * A breeze in the plants of the hero hill. The hill itself never moves: `map` (scripts/hill-map.py) says for every place
 * how far its plant swings and at which moment. Flower heads and tips swing, roots, ground and television do not.
 */
const shader = (detail: boolean) => `
uniform sampler2D hill;
uniform sampler2D map;
${detail ? 'uniform sampler2D detail;' : ''}
uniform float strength;
uniform float time;

void main() {
  vec2 plant = (texture(map, uv).rg - 128. / 255.) * 2.;
  // Passing gusts make the plants swing further; they push nothing sideways.
  float gust = .5 + .5 * clamp(w, 0., 1.);
  // Two swings of different length, so no plant repeats itself exactly.
  float swing = dot(plant, vec2(sin(time * 1.5), cos(time * 1.5))) * .75 + dot(plant.yx, vec2(cos(time * .93), sin(time * .93))) * .35;
  float lean = swing * gust * strength;
  // A plant that leans also comes down a little.
  vec2 from = uv - vec2(lean * .0125 * uv.x / p.x, lean * lean * .002);
  vec4 c = texture(hill, from);
${
  detail
    ? `  // The sharper television with the grass around it. Same place as .detail in hero.css.
  vec2 d = (from - vec2(.385, .01786)) / vec2(.22, .60715);
  vec4 near = texture(detail, d);
  if (all(greaterThan(d, vec2(0.))) && all(lessThan(d, vec2(1.)))) c = near + c * (1. - near.a);`
    : ''
}
  c.rgb *= 1. + lean * .06;
  color = c;
}`

/** Blows until the camera is well on its way (useHeroCamera); closer up only the still pictures are sharp enough. */
const strength = (host: HTMLElement) => {
  const { intro, camera } = heroScroll(host.closest<HTMLElement>('.hero')!)
  return intro < 0.3 ? 0 : 1 - Math.min(1, Math.max(0, (camera - 0.1) / 0.16))
}

/** The plants move less than half a pixel in this time. Half the work, and the rest of the hero keeps up. */
const EVERY = 1000 / 30

const place: Scene['place'] = (set, host) => {
  const { clientWidth, clientHeight } = host.querySelector('canvas')!
  set('scale', clientWidth / clientHeight, 1)
}

export const HILL_WIDE: Scene = {
  shader: shader(true),
  samplers: ['hill', 'map', 'detail'],
  pictures: [deskFg, deskMap, deskTv],
  place,
  strength,
  every: EVERY,
}
export const HILL_TALL: Scene = {
  shader: shader(false),
  samplers: ['hill', 'map'],
  pictures: [mobFg, mobMap],
  place,
  strength,
  every: EVERY,
}
