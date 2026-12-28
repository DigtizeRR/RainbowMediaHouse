import { useRef } from 'react'
import meadow from '../assets/hero/meadow.webp'
import meadowMap from '../assets/hero/meadow-map.webp'
import { useWind, type Scene } from '../hooks/useWind'

/** Lengths are in heights of the picture, which repeats sideways. */
const SHADER = `
uniform sampler2D meadow;

void main() {
  float ratio = float(textureSize(meadow, 0).x) / float(textureSize(meadow, 0).y);
  vec2 at = vec2(p.x / ratio + .5, p.y);
  float l = lean(at);
  // A plant that leans also comes down a little.
  vec2 from = at - vec2(l * .021 / ratio, l * l * .003);
  // Four places within the pixel, from the sharp picture: one from its smaller copies is soft and shimmers in motion.
  vec2 right = vec2(dFdx(p.x) / ratio, 0), down = vec2(0, dFdy(p.y));
  vec4 c = (texture(meadow, from + right * .125 + down * .375, -1.) + texture(meadow, from - right * .125 - down * .375, -1.)
    + texture(meadow, from + right * .375 - down * .125, -1.) + texture(meadow, from - right * .375 + down * .125, -1.)) / 4.;
  c.rgb *= 1. + l * .04;
  // The top of the picture is empty sky; blurred copies of the picture are not.
  color = c * smoothstep(.03, .06, from.y);
}`

const scene = (near: boolean): Scene => ({
  shader: SHADER,
  pictures: { meadow, map: meadowMap },
  place(set, host) {
    const row = host.clientHeight
    const width = host.clientWidth / row
    // The same places as in the still picture (sections.css).
    set('scale', width, host.querySelector('canvas')!.clientHeight / row)
    set('offset', -width / 2 - (near ? 520 / row : 0), 0)
  },
})
const FAR = scene(false)
const NEAR = scene(true)

/** A strip of meadow that moves in the wind while it is on screen. `near`: the row in front of the card. */
export function Grass({ near = false }: { near?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useWind(ref, near ? NEAR : FAR)
  return <div ref={ref} className={near ? 'grass near' : 'grass'} aria-hidden="true" />
}
