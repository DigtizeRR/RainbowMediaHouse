import type { Drawing } from '../../hooks/useWind'

/**
 * Draws the meadow: one or two wide pictures of grass, and cut-out plants standing in them. Each plant is a strip fixed at its
 * root that bends as one piece, so a flower head turns with its stem and keeps its shape.
 * Lengths are units: CSS pixels where --h is 250px (sections.css). x runs from the middle, y up from the bottom.
 */
export type Plan = {
  /** By name of the texture: left, bottom, width, height in units. Back to front. */
  grounds: { picture: string; box: number[]; sway: number }[]
  picture: string
  /** Width and height of that texture, px. Its small copy is used with the same numbers. */
  sheet: number[]
  /** Pixels of the texture per unit. */
  density: number
  /** Back to front. See ATTRIBUTES for the numbers. */
  plants: number[][]
}

/** How far the plants lean and how fast the wind goes, against the numbers in the plan. */
export type Wind = { reach: number; pace: number }

const SPAN = 250
const SEGMENTS = 14
/** Position in the texture (left, top, width, height, px); where it stands (side: -1 left edge, 0 middle, 1 right edge; x; y;
 *  root: from the left, 0..1); how it moves (tip, units; seconds; moment; where the head begins, 0..1); looks (size, light, hidden foot 0..1, mirrored). */
const ATTRIBUTES = ['cut', 'stand', 'move', 'look']

const GUST = `
uniform float time;
/** -1..1. Runs across the field from the left, in uneven fronts. */
float gust(vec2 at) {
  float front = sin(at.x * .0062 - time * .62 + .9 * sin(at.x * .0021 - time * .19 + at.y * .006));
  // A second, slower wind makes some gusts strong and lets others die away.
  return front * (.62 + .38 * sin(at.x * .0017 - time * .23 + at.y * .004));
}`

/** The fine grain of a photograph, one spot per pixel of the screen. */
const GRAIN = `
float grain() {
  vec3 k = fract(vec3(gl_FragCoord.xyx) * .1031);
  k += dot(k, k.yzx + 33.33);
  return .955 + .09 * fract((k.x + k.y) * k.z);
}`

const PICTURE_VERTEX = `#version 300 es
uniform vec2 view;
uniform vec4 box;
out vec2 uv;
out vec2 at;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  uv = vec2(corner.x, 1. - corner.y);
  at = box.xy + corner * box.zw;
  gl_Position = vec4(at.x / view.x * 2., at.y / view.y * 2. - 1., 0, 1);
}`

/** The field itself stays where it is: the tips stir by less than a pixel, and light runs over it with the gusts. */
const PICTURE_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec4 box;
uniform float sway;
in vec2 uv;
in vec2 at;
out vec4 color;
${GUST}
${GRAIN}
void main() {
  float g = gust(at);
  float stir = sway * (.6 + .4 * g) * sin(time * 1.25 - at.x * .021 + 1.7 * sin(at.y * .031 + at.x * .009));
  color = texture(picture, uv - vec2(stir / box.z, 0), -.5);
  color.rgb *= (1. + .045 * g) * grain();
}`

const PLANT_VERTEX = `#version 300 es
in vec2 strip;
in vec4 cut, stand, move, look;
uniform vec2 view;
uniform vec2 size;
uniform float density;
uniform float reach;
out vec2 uv;
out float height;
out float light;
flat out float foot;
${GUST}
void main() {
  vec2 whole = cut.zw / density * look.x;
  vec2 root = vec2(stand.x * view.x * .5 + stand.y, stand.z);
  float up = strip.y * whole.y;
  float across = (strip.x - stand.w) * whole.x;

  // Each plant has its own time; a gust reaches one after the other and makes them lean further.
  float g = gust(root);
  float swing = (.72 + .28 * g) * (.3 + .7 * sin(6.2832 * time / move.y + move.z - root.x * .004) + .12 * sin(6.2832 * time / move.y * 2.3 + move.z * 1.7));
  float lean = move.x * reach * swing;
  // Bends up to the head, and goes on straight from there.
  float neck = move.w, v = strip.y, bent = min(v, neck);
  float all = 2. * neck - neck * neck;
  float along = lean * (bent * bent + 2. * neck * (v - bent)) / all;
  float slope = lean * 2. * bent / all / whole.y;
  vec2 at = root + vec2(across * look.w + along, up - across * look.w * slope - .5 * along * slope);

  gl_Position = vec4(at.x / view.x * 2., at.y / view.y * 2. - 1., 0, 1);
  uv = (cut.xy + vec2(strip.x, 1. - v) * cut.zw) / size;
  height = v;
  foot = look.z;
  light = look.y * (1. + .045 * g);
}`

const PLANT_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D picture;
in vec2 uv;
in float height;
in float light;
flat in float foot;
out vec4 color;
${GRAIN}
void main() {
  color = texture(picture, uv, -.5);
  // The foot is hidden in the grass and in its shade.
  color.rgb *= light * grain() * mix(.6, 1., smoothstep(foot * .5, foot + .2, height));
  color *= smoothstep(foot * .35, foot + .02, height);
}`

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/** Draws `plan` in a canvas in `host`. `pictures`: in the order of `names`. Returns null if the browser cannot. */
export function createField(host: HTMLElement, plan: Plan, wind: Wind, names: string[], pictures: HTMLImageElement[]): Drawing | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return null
  const ground = compile(gl, PICTURE_VERTEX, PICTURE_FRAGMENT)
  const plant = compile(gl, PLANT_VERTEX, PLANT_FRAGMENT)
  if (!ground || !plant) return null

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const unit = Object.fromEntries(names.map((name, i) => [name, i]))
  const fill = (from: HTMLImageElement[]) =>
    from.forEach((source, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.generateMipmap(gl.TEXTURE_2D)
    })
  names.forEach((_, i) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  })
  fill(pictures)

  gl.useProgram(plant)
  const buffer = (data: Float32Array<ArrayBuffer>) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  }
  const strip = gl.getAttribLocation(plant, 'strip')
  buffer(new Float32Array(Array.from({ length: (SEGMENTS + 1) * 2 }, (_, i) => [i & 1, (i >> 1) / SEGMENTS]).flat()))
  gl.enableVertexAttribArray(strip)
  gl.vertexAttribPointer(strip, 2, gl.FLOAT, false, 0, 0)
  buffer(new Float32Array(plan.plants.flat()))
  ATTRIBUTES.forEach((name, i) => {
    const at = gl.getAttribLocation(plant, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 64, i * 16)
    gl.vertexAttribDivisor(at, 1)
  })
  gl.uniform1i(gl.getUniformLocation(plant, 'picture'), unit[plan.picture])
  gl.uniform2f(gl.getUniformLocation(plant, 'size'), plan.sheet[0], plan.sheet[1])
  gl.uniform1f(gl.getUniformLocation(plant, 'density'), plan.density)
  gl.uniform1f(gl.getUniformLocation(plant, 'reach'), wind.reach)

  const at = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name)
  const times = [at(ground, 'time'), at(plant, 'time')]
  const [picture, box, sway] = ['picture', 'box', 'sway'].map((name) => at(ground, name))

  let clock = 0
  const paint = () => {
    if (gl.isContextLost()) return
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(ground)
    gl.uniform1f(times[0], clock / 1000)
    for (const g of plan.grounds) {
      gl.uniform1i(picture, unit[g.picture])
      gl.uniform4fv(box, g.box)
      gl.uniform1f(sway, g.sway * wind.reach)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.useProgram(plant)
    gl.uniform1f(times[1], clock / 1000)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2, plan.plants.length)
    host.classList.add('drawn')
  }
  const resize = () => {
    const pixels = Math.min(2, window.devicePixelRatio)
    canvas.width = Math.round(host.clientWidth * pixels)
    canvas.height = Math.round(host.clientHeight * pixels)
    gl.viewport(0, 0, canvas.width, canvas.height)
    const scale = parseFloat(getComputedStyle(host).getPropertyValue('font-size')) / SPAN
    for (const program of [ground, plant]) {
      gl.useProgram(program)
      gl.uniform2f(at(program, 'view'), host.clientWidth / scale, host.clientHeight / scale)
    }
    paint()
  }
  const bare = () => host.classList.add('bare')
  host.classList.remove('bare')
  canvas.addEventListener('webglcontextlost', bare)
  host.append(canvas)
  resize()
  const watch = new ResizeObserver(resize)
  watch.observe(host)

  return {
    draw(now) {
      clock = now * wind.pace
      paint()
    },
    sharpen(sharp) {
      fill(sharp)
      paint()
    },
    remove() {
      watch.disconnect()
      canvas.removeEventListener('webglcontextlost', bare)
      host.classList.remove('drawn', 'bare')
      canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
