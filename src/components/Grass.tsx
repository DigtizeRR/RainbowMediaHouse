import { useEffect, useRef } from 'react'
import meadow from '../assets/hero/meadow.webp'
import { useReducedMotion } from '../hooks/useReducedMotion'

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0, 1); }`

/** Lengths are in heights of one row of grass. Roots stay, tips bend, and gusts travel from left to right. */
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D meadow;
uniform vec2 size;      // canvas, in pixels
uniform float row;      // height of one row, in pixels
uniform vec2 shift;     // sideways shift of the first and second row
uniform float second;   // top of the second row, 0 for none
uniform float time;
out vec4 color;

float wind(float x) {
  float gust = .6 + .4 * sin(x * .45 - time * .5);
  return gust * (.35 + .65 * sin(x * .9 - time * 1.25) + .3 * sin(x * 2.3 - time * 2.1)) + .1 * sin(x * 13. - time * 4.2);
}

vec4 grass(vec2 p, float shiftX) {
  float up = clamp(1. - p.y, 0., 1.);
  float bend = wind(p.x + shiftX) * pow(up, 1.5);
  float ratio = float(textureSize(meadow, 0).x) / float(textureSize(meadow, 0).y);
  vec4 c = texture(meadow, vec2((p.x - bend * .085 - shiftX) / ratio + .5, p.y));
  c.rgb *= 1. + bend * .1;
  return p.y < 0. || p.y > 1. ? vec4(0) : c;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x - size.x * .5, size.y - gl_FragCoord.y) / row;
  color = grass(p, shift.x);
  if (second > 0.) {
    vec4 front = grass(p - vec2(0, second), shift.y);
    color = front + color * (1. - front.a);
  }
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
  gl.uniform1f(at('second'), near ? 0 : 0.62)

  const resize = () => {
    const density = Math.min(2, window.devicePixelRatio)
    const row = host.clientHeight
    canvas.width = Math.round(host.clientWidth * density)
    canvas.height = Math.round(canvas.clientHeight * density)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(at('size'), canvas.width, canvas.height)
    gl.uniform1f(at('row'), row * density)
    // The same places as in the still picture (sections.css).
    gl.uniform2f(at('shift'), (near ? 420 : 0) / row, 760 / row)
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
