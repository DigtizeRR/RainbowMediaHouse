import { useEffect, useMemo, type RefObject } from 'react'
import { useReducedMotion } from './useReducedMotion'

/** One triangle that covers the canvas. */
const VERTEX = `#version 300 es
uniform vec2 scale;     // canvas to p: p = uv * scale + offset
uniform vec2 offset;
out vec2 uv;            // in the canvas, 0..1 from the top left
out vec2 p;             // the same place, in heights of the picture

void main() {
  uv = vec2(gl_VertexID == 1, gl_VertexID == 2) * 2.;
  p = uv * scale + offset;
  gl_Position = vec4(uv.x * 2. - 1., 1. - uv.y * 2., 0, 1);
}`

/**
 * Start of every fragment shader. The ground never moves: `map` (scripts/plant-map.py) says for every place how far its
 * plant swings and at which moment. Flower heads and tips swing, roots do not.
 */
const HEAD = `#version 300 es
precision highp float;
uniform sampler2D map;
uniform float time;
in vec2 uv;
in vec2 p;
out vec4 color;

/** How far the plant at this place in the picture leans, about -1..1. */
float lean(vec2 at) {
  vec2 plant = (texture(map, at).rg - 128. / 255.) * 2.;
  // Passing gusts make the plants swing further; they push nothing sideways.
  float gust = .75 + .25 * sin(p.x * 1.2 - time * .5 + .8 * sin(p.x * .6 - time * .15 + p.y * 1.4));
  // Two swings of different length, so no plant repeats itself exactly.
  return gust * (dot(plant, vec2(sin(time * 1.5), cos(time * 1.5))) * .75 + dot(plant.yx, vec2(cos(time * .93), sin(time * .93))) * .35);
}
`

/** Milliseconds between pictures. Plants move about half a pixel in this time; the rest of the page keeps up. */
const EVERY = 1000 / 30

/** Milliseconds a host near the screen waits for its drawing before `failed` shows something else. */
const PATIENCE = 2500

type Set = (name: string, ...values: number[]) => void

export type Scene = {
  /** GLSL after HEAD: the samplers of `pictures`, and main(). */
  shader: string
  /** By sampler; `map` is the movement map. */
  pictures: Record<string, string>
  /** Sets the uniforms that depend on the size of the host: scale and offset, and its own. */
  place: (set: Set, host: HTMLElement) => void
  /** 0..1, read every frame. At 0 the still picture shows. */
  strength?: (host: HTMLElement) => number
}

/** `draw`: at this moment, in milliseconds. `sharpen`: takes `pictures` in place of `quick` (Source). */
export type Drawing = { draw: (clock: number) => void; sharpen?: (pictures: HTMLImageElement[]) => void; remove: () => void }

/** Draws the scene in a canvas over the still picture in `host`. Returns null if the browser cannot. */
function createWind(host: HTMLElement, scene: Scene, pictures: HTMLImageElement[]): Drawing | null {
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
    gl.uniform1i(gl.getUniformLocation(program, Object.keys(scene.pictures)[i]), i)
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
    const density = Math.min(2, window.devicePixelRatio)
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

const loaded = () =>
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise<void>((done) => window.addEventListener('load', () => done(), { once: true }))

const load = (sources: string[]) =>
  Promise.all(
    sources.map(async (src) => {
      const picture = Object.assign(new Image(), { src })
      await picture.decode()
      return picture
    }),
  )

/** What a canvas over `host` shows. Must keep its identity between renders. */
export type Source = {
  /** Loaded when the host comes within `ahead` of the screen (200px if not set), then given to `create` in this order. */
  pictures: string[]
  /** Small copies of `pictures`, in the same order: the drawing is made with these, without waiting for the page to load. */
  quick?: string[]
  ahead?: string
  create: (host: HTMLElement, pictures: HTMLImageElement[]) => Drawing | null
  /** Called if it cannot be made, or is late: then `create` may still follow. */
  failed?: (host: HTMLElement) => void
  /** With reduced motion it is still made, but never runs. */
  still?: boolean
}

/** Makes the drawing when `ref` comes near the screen, and runs it only while it is there. */
export function useDrawing(ref: RefObject<HTMLElement | null>, source: Source) {
  const calm = useReducedMotion()

  useEffect(() => {
    if (calm && !source.still) return
    const host = ref.current!
    let frame = 0
    let visible = false
    let close = false
    let asked = false
    let gone = false
    let late = 0
    let drawing: Drawing | null = null
    let clock = 0
    let before = 0
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      // A few milliseconds early still counts, or every other frame would be missed.
      if (now - before < EVERY - 4) return
      // Real time, so the speed is even however late a frame is. A pause does not count.
      clock += Math.min(now - before, 100)
      before = now
      drawing!.draw(clock)
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (visible && drawing && !calm) frame = requestAnimationFrame(step)
    }
    /** Not for a visitor who has moved on: it would hold up what is on the screen now. Asked again on the way back. */
    const left = () => {
      if (!close) asked = false
      return gone || !close
    }
    const start = (pictures: HTMLImageElement[]) => {
      if (left()) return
      drawing = source.create(host, pictures)
      if (!drawing) source.failed?.(host)
      run()
    }
    const prepare = async () => {
      if (source.quick) {
        start(await load(source.quick))
        if (!drawing) return
      }
      await loaded()
      if (drawing ? gone : left()) return
      const pictures = await load(source.pictures)
      if (!source.quick) start(pictures)
      else if (!gone) drawing!.sharpen!(pictures)
    }
    const near = new IntersectionObserver(
      // A busy page gets several entries at once: the last one is true now.
      (entries) => {
        close = entries.at(-1)!.isIntersecting
        if (!close || asked) return
        asked = true
        // A picture that fails to load leaves the still one in place.
        prepare().catch(() => {
          if (!gone && !drawing) source.failed?.(host)
        })
      },
      { rootMargin: source.ahead ?? '200px' },
    )
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.at(-1)!.isIntersecting
        run()
        clearTimeout(late)
        if (visible && !drawing) late = window.setTimeout(() => drawing ?? source.failed?.(host), PATIENCE)
      },
      { rootMargin: '200px' },
    )
    // The hill starts below the edge of the hero: watch the stage, so it is ready before it rises.
    const area = host.closest('.stage') ?? host
    near.observe(area)
    io.observe(area)
    return () => {
      gone = true
      near.disconnect()
      io.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(late)
      drawing?.remove()
    }
  }, [calm, ref, source])
}

/** Moves the picture in `ref` in the wind while it is near the screen. `scene` must keep its identity between renders. */
export function useWind(ref: RefObject<HTMLElement | null>, scene: Scene) {
  useDrawing(
    ref,
    useMemo(() => ({ pictures: Object.values(scene.pictures), create: (host, pictures) => createWind(host, scene, pictures) }), [scene]),
  )
}
