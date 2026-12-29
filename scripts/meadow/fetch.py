"""The footer meadow (src/components/meadow) is rendered from photo-scanned plants by Poly Haven (polyhaven.com, CC0).
To make it again, in an environment with `bpy` 4.5 (Blender as a module), numpy, scipy and Pillow, from the repository root:
  python scripts/meadow/fetch.py          the plants, 60 MB, into $MEADOW (/tmp/meadow if not set)
  python scripts/meadow/ground.py body    the field of grass, about 40 minutes on an old laptop
  python scripts/meadow/ground.py far     the field far away
  python scripts/meadow/sprites.py        every flower, seed head and tuft as a cut-out
  python scripts/meadow/plan.py           colours, places, sheets: writes src/assets/meadow/
  python scripts/meadow/quick.py          small copies that show first
To move a plant or change a colour, change plan.py or pack.py and run only the last two."""
import json, os, urllib.request
WORK = os.environ.get('MEADOW', '/tmp/meadow') + '/'
PLANTS = ['grass_medium_01', 'grass_medium_02', 'grass_bermuda_01', 'flower_gazania', 'flower_heliophila', 'flower_ursinia', 'dandelion_01', 'weed_plant_02']
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'rainbow-meadow/1.0'}), timeout=600).read()
os.makedirs(WORK + 's', exist_ok=True)
for name in PLANTS:
    blend = json.loads(get(f'https://api.polyhaven.com/files/{name}'))['blend']['1k']['blend']
    for path, url in [(f'{name}.blend', blend['url'])] + [(p, i['url']) for p, i in blend['include'].items()]:
        to = f'{WORK}a/{name}/{path}'; os.makedirs(os.path.dirname(to), exist_ok=True)
        if not os.path.exists(to): open(to, 'wb').write(get(url))
    print(name)
