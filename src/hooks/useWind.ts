import { useEffect, type RefObject } from 'react'
import { useReducedMotion } from './useReducedMotion'

const COLUMNS = 128
const ROWS = 24

/** The waves are long, so the wind is worked out on a grid and not for every pixel: the same picture for far less work. */
const VERTEX = `#version 300 es
uniform vec2 scale;     // canvas to p: p = uv * scale + offset
uniform vec2 offset;
uniform float time;
out vec2 uv;            // in the canvas, 0..1 from the top left
out vec2 p;             // the same place, in heights of the picture
out float w;            // the wind there

/** How far the plants at p lean. Only smooth waves of one fixed speed each: plants side by side never drift apart, however long the page is open. */
float wind(vec2 p) {
  float gust = .5 + .5 * sin(p.x * 1.2 - time * .5 + .8 * sin(p.x * .6 - time * .15 + p.y * 1.4));
  float ripple = sin(p.x * 2.6 - time * .85 + p.y * 1.6 + .6 * sin(p.x * 1.5 + p.y * 2.));
  // Neighbouring stems follow one another a moment later.
  float sway = sin(time * 1.15 - p.x * 2.4 + 1.3 * sin(p.x * 4.6 + p.y * 1.8) + .5 * sin(p.x * 8.3 - p.y * 2.2));
  return gust * .8 + ripple * (.12 + .14 * gust) + sway * (.08 + .13 * gust);
}

void main() {
  int cell = gl_VertexID / 6;
  int corner = gl_VertexID % 6;
  vec2 at = vec2(cell % ${COLUMNS}, cell / ${COLUMNS}) + vec2(corner == 1 || corner > 3, corner == 2 || corner == 3 || corner == 5);
  uv = at / vec2(${COLUMNS}, ${ROWS});
  p = uv * scale + offset;
  w = wind(p);
  gl_Position = vec4(uv.x * 2. - 1., 1. - uv.y * 2., 0, 1);
}`

/** Start of every fragment shader. */
const HEAD = `#version 300 es
precision highp float;
in vec2 uv;
in vec2 p;
in float w;
out vec4 color;
`

type Set = (name: string, ...values: number[]) => void

export type Scene = {
  /** GLSL after HEAD: its samplers in the order of `pictures`, and main(). */
  shader: string
  samplers: string[]
  pictures: string[]
  /** Sets the uniforms that depend on the size of the host: scale and offset, and its own. */
  place: (set: Set, host: HTMLElement) => void
  /** Milliseconds between pictures; without it every frame of the screen. */
  every?: number
  /** 0..1, read every frame. At 0 the still picture shows. */
  strength?: (host: HTMLElement) => number
}

type Wind = { draw: (clock: number) => void; remove: () => void }

/** Draws the scene in a canvas over the still picture in `host`. Returns null if the browser cannot. */
function createWind(host: HTMLElement, scene: Scene, pictures: HTMLImageElement[]): Wind | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, HEAD + scene.shader],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  pictures.forEach((picture, i) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(gl.getUniformLocation(program, scene.samplers[i]), i)
  })

  const set: Set = (name, ...values) => {
    const at = gl.getUniformLocation(program, name)
    if (values.length === 1) gl.uniform1f(at, values[0])
    else if (values.length === 2) gl.uniform2fv(at, values)
    else gl.uniform4fv(at, values)
  }
  const time = gl.getUniformLocation(program, 'time')
  const strength = gl.getUniformLocation(program, 'strength')

  const resize = () => {
    const density = Math.min(1.5, window.devicePixelRatio)
    canvas.width = Math.round(canvas.clientWidth * density)
    canvas.height = Math.round(canvas.clientHeight * density)
    gl.viewport(0, 0, canvas.width, canvas.height)
    scene.place(set, host)
  }
  const still = () => host.classList.remove('windy')
  canvas.addEventListener('webglcontextlost', still)
  host.append(canvas)
  resize()
  const watch = new ResizeObserver(resize)
  watch.observe(host)

  return {
    draw(clock) {
      if (gl.isContextLost()) return
      const force = scene.strength?.(host) ?? 1
      if (!force) return still()
      gl.uniform1f(time, clock / 1000)
      gl.uniform1f(strength, force)
      gl.drawArrays(gl.TRIANGLES, 0, COLUMNS * ROWS * 6)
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

const loaded = () =>
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise<void>((done) => window.addEventListener('load', () => done(), { once: true }))

/** Moves the picture in `ref` in the wind while it is near the screen. `scene` must keep its identity between renders. */
export function useWind(ref: RefObject<HTMLElement | null>, scene: Scene) {
  const calm = useReducedMotion()

  useEffect(() => {
    if (calm) return
    const host = ref.current!
    let frame = 0
    let visible = false
    let asked = false
    let gone = false
    let wind: Wind | null = null
    let clock = 0
    let before = 0
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      // A few milliseconds early still counts, or every other frame would be missed.
      if (scene.every && now - before < scene.every - 4) return
      // Real time, so the speed is even however late a frame is. A pause does not count.
      clock += Math.min(now - before, 100)
      before = now
      wind!.draw(clock)
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (visible && wind) frame = requestAnimationFrame(step)
    }
    const prepare = async () => {
      await loaded()
      const pictures = scene.pictures.map((src) => Object.assign(new Image(), { src }))
      await Promise.all(pictures.map((picture) => picture.decode()))
      if (gone) return
      wind = createWind(host, scene, pictures)
      run()
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !asked) {
          asked = true
          // A picture that fails to load leaves the still one in place.
          prepare().catch(() => {})
        }
        run()
      },
      { rootMargin: '200px' },
    )
    // The hill starts below the edge of the hero: watch the stage, so it is ready before it rises.
    io.observe(host.closest('.stage') ?? host)
    return () => {
      gone = true
      io.disconnect()
      cancelAnimationFrame(frame)
      wind?.remove()
    }
  }, [calm, ref, scene])
}
