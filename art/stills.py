"""Flattens the layers into two pictures: the scene for browsers without WebGL, and the night view at the foot of the page."""
import sys
import numpy as np
from PIL import Image

A = sys.argv[1] if len(sys.argv) > 1 else 'public/art'
W, PAPER, GOLD = 1600, np.array((0.965, 0.95, 0.93), np.float32), np.array((0.70, 0.50, 0.20), np.float32)


def layer(name, size):
    bands = Image.open(f'{A}/{name}.webp').convert('RGBA').split()  # apart, or resizing drops colour under clear alpha
    return np.dstack([np.asarray(b.resize(size, Image.LANCZOS), np.float32) / 255 for b in bands])


def put(img, name, w, x, y, how):
    im = Image.open(f'{A}/{name}.webp')
    h = round(w * im.height / im.width)
    a = layer(name, (w, h))
    H = img.shape[0]
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    s = np.s_[y0:y1, x0:x1]
    img[s] = how(img[s], a[y0 - y:y1 - y, x0 - x:x1 - x])


def ink(colour, k=1.0):
    def f(b, a):
        out = b.copy()
        out[..., :3] = b[..., :3] * (1 - a[..., 3:] * k) + colour * a[..., 3:] * k
        if b.shape[-1] == 4:
            out[..., 3] = np.maximum(b[..., 3], a[..., 3] * k)
        return out
    return f


wet = lambda b, a: (b * (1 - a[..., 3:]) + PAPER * a[..., 3:]) * (1 - a[..., :3])
img = np.ones((1000, W, 3), np.float32) * PAPER
put(img, 'sky', W, 0, 0, lambda b, a: b * (1 - a[..., :3]))
put(img, 'sky-ink', W, 0, 0, ink(GOLD))
R, px, py = 215, 1150, 420
S = lambda n: round(n * R)
put(img, 'orbit-ink', S(4.14), px - S(2.07), py - S(2.07), ink(GOLD))
put(img, 'planet', S(1100 / 430), px - S(550 / 430), py - S(550 / 430), wet)
put(img, 'planet-ink', S(4.6), px - S(2.3), py - S(2.3), ink(GOLD))
for n, y in (('mountains', 505), ('hill', 480), ('front', 660)):
    put(img, n, W, 0, y, wet)
    put(img, n + '-ink', W, 0, y, ink(GOLD))
Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(f'{A}/still.webp', quality=78, method=6)


def dusk(near, far):
    """Repaints a daylight layer for night: shadows go to `near`, bare paper to `far`, lit windows stay lit."""
    near, far = np.array(near, np.float32), np.array(far, np.float32)

    def f(b, a):
        T = 1 - a[..., :3]
        lum = T.mean(-1, keepdims=True)
        c = near + (far - near) * lum
        warm = np.clip((T[..., :1] - T[..., 2:] - 0.30) * 4, 0, 1)
        c = c * (1 - warm) + np.array((0.93, 0.68, 0.33), np.float32) * warm
        k = a[..., 3:]
        out = b.copy()
        out[..., :3] = b[..., :3] * (1 - k) + c * k
        out[..., 3] = np.maximum(b[..., 3], a[..., 3])
        return out
    return f


img = np.zeros((620, W, 4), np.float32)
img[..., :3] = (0.067, 0.051, 0.075)
LIGHT = np.array((0.80, 0.63, 0.36), np.float32)
put(img, 'mountains', W, 0, 60, dusk((0.09, 0.07, 0.11), (0.27, 0.21, 0.30)))
put(img, 'mountains-ink', W, 0, 60, ink(LIGHT, 0.8))
put(img, 'hill', W, 0, 45, dusk((0.06, 0.045, 0.07), (0.23, 0.18, 0.25)))
put(img, 'hill-ink', W, 0, 45, ink(LIGHT))
put(img, 'front', W, 0, 235, dusk((0.03, 0.02, 0.035), (0.14, 0.10, 0.155)))
put(img, 'front-ink', W, 0, 235, ink(LIGHT, 0.8))
Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(f'{A}/night.webp', quality=80, method=6)
