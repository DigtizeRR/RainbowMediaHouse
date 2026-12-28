"""Makes the movement maps of the hero hill (src/components/hero/hill.ts) and the footer meadow (src/components/Grass.tsx)
from their photographs.
Red and green: how each plant swings, as a vector around middle grey (length: how far; direction: its moment in the swing).
Grey does not move: roots, dark gaps, the ground, the television. Run again if a photograph changes: python3 scripts/plant-map.py
Needs numpy and Pillow."""
import numpy as np
from PIL import Image

ART = 'src/assets/hero/'
# picture, its map, television (left, top, right, bottom, 0..1) or None if the picture repeats sideways,
# size of the map, unit: a third of a pixel of the wide hill, so plants are the same number of units everywhere,
# cell: width and height of the area that swings as one, own: how much its moment differs from its neighbours,
# soft: over how many units swing and moment change. The meadow is seen from close by: a plant must move as a whole, or it bends out of shape.
PICTURES = [
    ('desk-fg', 'desk-map', (0.4, 0.09, 0.595, 0.54), (1200, 336), 1, (15, 46), 1.3, (3.4, 4.5)),
    ('mob-fg', 'mob-map', (0.235, 0.11, 0.75, 0.485), (600, 552), 552 / 336, (15, 46), 1.3, (3.4, 4.5)),
    ('meadow', 'meadow-map', None, (920, 315), 1.5, (38, 100), 0.7, (11, 15)),
]


def blur(a, r, repeat=False):
    n = int(3 * r) + 1
    k = np.exp(-(np.arange(-n, n + 1) ** 2) / (2 * r * r))
    k /= k.sum()
    for axis in (0, 1):
        a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, n, 'wrap' if repeat and axis else 'edge'), k, 'valid'), axis, a)
    return a.astype(np.float32)


def step(a, lo, hi):
    k = np.clip((a - lo) / (hi - lo), 0, 1)
    return k * k * (3 - 2 * k)


for name, output, television, (W, H), u, cell, moment, soft in PICTURES:
    repeat = television is None
    rgba = np.asarray(Image.open(f'{ART}{name}.webp').convert('RGBA').resize((W, H), Image.LANCZOS), np.float32) / 255
    rgb, alpha = rgba[..., :3], rgba[..., 3]
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    light = rgb.max(2)

    # Flower heads: anything lit that is not green. Below each one its stem follows, less and less.
    flower = step(np.maximum(R, B) - G * 0.96, 0.02, 0.14) * step(light, 0.3, 0.5) * alpha
    flower = np.clip(blur(flower, 2.2 * u, repeat) * 1.7, 0, 1)
    stem = flower.copy()
    fade = np.exp(-1 / (13 * u))
    for row in range(1, H):
        stem[row] = np.maximum(stem[row], stem[row - 1] * fade)

    # Tall blades against the sky: from the line of the hill up to their tips.
    solid = blur(alpha, 7 * u, repeat) > 0.86
    line = np.where(solid.any(0), solid.argmax(0), H).astype(np.float32)
    line = blur(np.repeat(line[None], 8, 0), 10 * u, repeat)[0]
    blade = step(line[None] - y, -8 * u, 22 * u)

    # Lit blades of grass on the hill, brighter than what is around them. Dark gaps are roots.
    lit = step(blur(light, 1.5 * u, repeat) - blur(light, 12 * u, repeat), -0.01, 0.09) * alpha

    # Nearer plants are larger and swing further.
    near = 0.75 + 0.5 * step(y / H, 0.35, 1)
    far = np.maximum.reduce([stem * near, blade * 0.9, lit * 0.85 * near])
    far = blur(far, soft[0] * u, repeat)

    # Every plant has its own moment: cells about as wide as a plant and three times as tall.
    rng = np.random.default_rng(7)
    cw, ch = cell[0] * u, cell[1] * u
    cols, rows = (round(W / cw), int(H / ch) + 3) if repeat else (int(W / cw) + 3, int(H / ch) + 3)
    if repeat:
        cw = W / cols
    jx, jy = rng.uniform(0.1, 0.9, (rows, cols)), rng.uniform(0.1, 0.9, (rows, cols))
    own = rng.uniform(-moment, moment, (rows, cols))
    gx, gy = x / cw + (0 if repeat else 1), y / ch + 1
    # A gust reaches the next plant a little later; whole waves if the picture repeats.
    wave = 7.5 * cw / H
    if repeat:
        wave = round(wave * cols / (2 * np.pi)) * 2 * np.pi / cols
    best = np.full((H, W), 1e9, np.float32)
    phase = np.zeros((H, W), np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            i = np.clip(gy.astype(int) + dy, 0, rows - 1)
            k = gx.astype(int) + dx
            j = k % cols if repeat else np.clip(k, 0, cols - 1)
            k = k if repeat else j
            d = (gx - k - jx[i, j]) ** 2 + (gy - i - jy[i, j]) ** 2
            closer = d < best
            best = np.where(closer, d, best)
            phase = np.where(closer, own[i, j] - (k + jx[i, j]) * wave, phase)
    c, s = blur(np.cos(phase), soft[1] * u, repeat), blur(np.sin(phase), soft[1] * u, repeat)

    # The television stands still, and so does the grass right at it.
    if not repeat:
        l, t, r, b = television
        off = np.hypot(np.maximum(np.maximum(l * W - x, x - r * W), 0), np.maximum(np.maximum(t * H - y, y - b * H), 0))
        far *= step(off, 3 * u, 22 * u) * step(np.minimum(x, W - 1 - x), 0, 14 * u)

    red, green = far * c, far * s
    print(name, 'longest', np.hypot(red, green).max().round(2), 'mean', np.abs([red.mean(), green.mean()]).round(4),
          'still part', (np.hypot(red, green)[solid] < 0.15).mean().round(2))
    out = np.stack([red, green, np.zeros_like(red)], 2) * 0.5 + 0.5
    picture = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
    if repeat:
        # So soft that half the size holds it; without loss, as the blocks of lossy compression would show as steps in the stems.
        picture.resize((W // 2, H // 2), Image.BOX).save(f'{ART}{output}.webp', lossless=True, method=6)
    else:
        picture.save(f'{ART}{output}.webp', quality=92, method=6)
