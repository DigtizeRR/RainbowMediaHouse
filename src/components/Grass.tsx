import { useRef } from 'react'
import meadow from '../assets/hero/meadow.webp'
import { useWind, type Scene } from '../hooks/useWind'

/** Lengths are in heights of the picture. The photograph stays whole; each stem in it sways on its own, and gusts travel from left to right. */
const SHADER = `
uniform sampler2D meadow;
uniform float row;      // height of the picture, in pixels
uniform float shift;    // sideways shift of the picture

void main() {
  vec2 p = vec2(gl_FragCoord.x - size.x * .5, size.y - gl_FragCoord.y) / row;
  p.x -= shift;
  // Free tips at the top move most; lower down the plants hold each other.
  float free = mix(.3, 1., pow(clamp(1. - p.y, 0., 1.), 1.6));
  float w = wind(p);
  float lean = w * free;
  vec2 from = p - vec2(lean * .038, abs(lean) * lean * .007);
  float ratio = float(textureSize(meadow, 0).x) / float(textureSize(meadow, 0).y);
  vec4 c = texture(meadow, vec2(from.x / ratio + .5, from.y));
  // Bent leaves catch the light.
  c.rgb *= 1. + (w - .4) * .1;
  // The top of the picture is empty sky; blurred copies of the picture are not.
  color = c * smoothstep(.03, .06, from.y);
}`

const scene = (near: boolean): Scene => ({
  shader: SHADER,
  samplers: ['meadow'],
  pictures: [meadow],
  place(set, host, density) {
    const row = host.clientHeight
    set('row', row * density)
    // The same places as in the still picture (sections.css).
    set('shift', near ? 520 / row : 0)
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
