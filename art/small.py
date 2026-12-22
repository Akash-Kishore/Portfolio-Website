"""Makes the smaller copies of the landing page layers that phones use."""
import os
from PIL import Image

A = 'public/art'
os.makedirs(f'{A}/small', exist_ok=True)
for name in ['sky-ink', 'planet', 'planet-ink', 'orbit-ink', 'mountains', 'mountains-ink', 'hill', 'hill-ink', 'front', 'front-ink']:
    im = Image.open(f'{A}/{name}.webp')
    k = 0.65 if im.width < 1300 else 0.5
    im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(f'{A}/small/{name}.webp', quality=82, method=6, exact=True)
