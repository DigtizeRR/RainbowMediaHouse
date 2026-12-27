import { useEffect, useRef } from 'react'
import meadow from '../assets/hero/meadow.webp'
import { useReducedMotion } from '../hooks/useReducedMotion'

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0, 1); }`

/** Lengths are in heights of the picture. The photograph stays whole; each stem in it sways on its own, and gusts travel from left to right. */
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D meadow;
uniform vec2 size;      // canvas, in pixels
uniform float row;      // height of the picture, in pixels
uniform float shift;    // sideways shift of the picture
uniform float time;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(.1031, .1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}

/** How far the plants at p lean, and how strong the gust there is. */
vec2 wind(vec2 p) {
  // Nearer plants are larger, so the same gust looks wider lower down.
  float gust = smoothstep(.3, .8, noise(vec2(p.x * 1.1 - time * .62, p.y * .7 + time * .05) + 50.));
  float ripple = noise(vec2(p.x * 4.5 - time * 1.7, p.y * 1.6) + 90.) - .5;
  // Stems: narrow across, long upwards. Each has its own rhythm.
  vec2 stem = vec2(p.x * 26., p.y * 2.6) + 200.;
  float own = noise(stem);
  float sway = sin(time * (1.7 + 1.1 * own) + own * 12.);
  return vec2(gust * .75 + ripple * (.25 + .5 * gust) + sway * (.1 + .22 * gust), gust);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x - size.x * .5, size.y - gl_FragCoord.y) / row;
  p.x -= shift;
  // Free tips at the top move most; lower down the plants hold each other.
  float free = mix(.3, 1., pow(clamp(1. - p.y, 0., 1.), 1.6));
  vec2 w = wind(p);
  float lean = w.x * free;
  vec2 from = p - vec2(lean * .03, abs(lean) * lean * .007);
  float ratio = float(textureSize(meadow, 0).x) / float(textureSize(meadow, 0).y);
  vec4 c = texture(meadow, vec2(from.x / ratio + .5, from.y));
  // Bent leaves catch the light.
  c.rgb *= 1. + (w.x - .3) * .13;
  // The top of the picture is empty sky; blurred copies of the picture are not.
  color = c * smoothstep(.03, .06, from.y);
}`

type Wind = { draw: (now: number) => void; remove: () => void }

/** Draws the grass in the wind over the still picture in `host`. Returns null if the browser cannot. */
function createWind(host: HTMLElement, picture: HTMLImageElement, near: boolean): Wind | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // One triangle that covers the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const time = at('time')

  const resize = () => {
    const density = Math.min(2, window.devicePixelRatio)
    const row = host.clientHeight
    canvas.width = Math.round(host.clientWidth * density)
    canvas.height = Math.round(canvas.clientHeight * density)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(at('size'), canvas.width, canvas.height)
    gl.uniform1f(at('row'), row * density)
    // The same places as in the still picture (sections.css).
    gl.uniform1f(at('shift'), near ? 520 / row : 0)
  }
  const still = () => host.classList.remove('windy')
  canvas.addEventListener('webglcontextlost', still)
  host.append(canvas)
  resize()
  const watch = new ResizeObserver(resize)
  watch.observe(host)

  return {
    draw(now: number) {
      if (gl.isContextLost()) return
      gl.uniform1f(time, now / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      host.classList.add('windy')
    },
    remove() {
      watch.disconnect()
      still()
      canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

/** A strip of meadow that moves in the wind while it is on screen. `near`: the row in front of the card. */
export function Grass({ near = false }: { near?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()

  useEffect(() => {
    if (calm) return
    const host = ref.current!
    let frame = 0
    let visible = false
    let wind: Wind | null = null
    let picture: HTMLImageElement | null = null
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      wind!.draw(now)
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (visible && wind) frame = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !picture) {
          picture = new Image()
          picture.onload = () => {
            wind = createWind(host, picture!, near)
            run()
          }
          picture.src = meadow
        }
        run()
      },
      { rootMargin: '200px' },
    )
    io.observe(host)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      if (picture) picture.onload = null
      wind?.remove()
    }
  }, [calm, near])

  return <div ref={ref} className={near ? 'grass near' : 'grass'} aria-hidden="true" />
}
