"""Small copies of the meadow pictures, a third as wide: the meadow shows with these until the sharp ones are decoded.
Run after plan.py, from the repository root. Needs only Pillow. Also writes the size of each sheet of plants into plans.json."""
import json, os
from PIL import Image
OUT = 'src/assets/meadow/'
size = {}
for name in ['body', 'far', 'near', 'plants', 'body-small', 'plants-small']:
    im = Image.open(f'{OUT}{name}.avif').convert('RGBA'); size[name] = im.size
    small = [round(n / 3) for n in im.size]
    # Colour and transparency apart: clear pixels carry the colour of the plant next to them (bleed in pack.py).
    quick = im.convert('RGB').resize(small, Image.LANCZOS); quick.putalpha(im.getchannel('A').resize(small, Image.LANCZOS))
    to = f'{OUT}{name}-quick.avif'; quick.save(to, quality=40, speed=2); print(to, small, os.path.getsize(to) // 1024, 'KB')
plans = json.load(open(OUT + 'plans.json'))
for plan in plans.values(): plan['sheet'] = size[{'plantsSmall': 'plants-small'}.get(plan['picture'], plan['picture'])]
json.dump(plans, open(OUT + 'plans.json', 'w'), separators=(',', ':'))
