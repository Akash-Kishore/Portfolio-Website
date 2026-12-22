"""Backgrounds: a brushy painted cloud, paper grain, and the ragged edges where one section's paint meets the next."""
import sys
import numba as nb
import numpy as np
from kit import *

OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/art'


def tiled(n, cell, seed, octaves=5):
    """fbm that repeats at the edges."""
    out, amp = np.zeros((n, n), f32), 1.0
    for i in range(octaves):
        g = max(int(round(n / (cell / 2 ** i))), 2)
        base = np.random.default_rng(seed + i).standard_normal((g, g)).astype(f32)
        big = cv2.resize(np.tile(base, (3, 3)), (3 * n, 3 * n), interpolation=cv2.INTER_CUBIC)
        out += amp * big[n:2 * n, n:2 * n]
        amp *= 0.55
    return out / 1.2


@nb.njit(parallel=True, fastmath=True)
def smear(src, vx, vy, steps):
    """Drags the paint along the flow, which leaves brush strokes."""
    n = src.shape[0]
    out = np.zeros_like(src)
    for y in nb.prange(n):
        for x in range(n):
            total = 0.0
            for s in (-1.0, 1.0):
                px, py = float(x), float(y)
                for _ in range(steps):
                    i, j = int(py) % n, int(px) % n
                    total += src[i, j]
                    px += s * vx[i, j]
                    py += s * vy[i, j]
            out[y, x] = total / (2 * steps)
    return out


def cloud():
    n = 1280
    field = tiled(n, 420, 3, 3)
    gy, gx = np.gradient(blur(np.tile(field, (3, 3)), 6)[n:2 * n, n:2 * n])
    vx, vy = -gy + 0.0012, gx * 0.7
    m = np.hypot(vx, vy) + 1e-6
    vx, vy = (vx / m).astype(f32), (vy / m).astype(f32)
    dabs = tiled(n, 11, 9, 2)
    strokes = smear(dabs.astype(f32), vx, vy, 16)
    strokes = strokes / strokes.std()
    body = tiled(n, 460, 21, 5)
    body = body / body.std()
    c = 0.5 + 0.15 * body + 0.055 * strokes * (0.6 + 0.4 * np.tanh(body))
    c = np.clip(c + 0.02 * tiled(n, 3, 40, 1), 0, 1)
    save(f'{OUT}/cloud.webp', np.dstack([c] * 3), q=68)


def grain():
    n = 420
    g = 0.5 * tiled(n, 5.2, 60, 1) + 0.5 * tiled(n, 2.7, 61, 1) + 0.25 * tiled(n, 14, 62, 1)
    save(f'{OUT}/grain.webp', np.dstack([np.clip(0.5 + g * 0.2, 0, 1)] * 3), q=60)


def edges():
    w, h = 2400, 220
    yy = np.arange(h, dtype=f32)[:, None]
    for i in range(3):
        r = np.random.default_rng(200 + i)
        x = np.arange(w)
        line = 110 + sum(np.interp(x, np.linspace(0, w, m), np.r_[(v := r.standard_normal(m - 1)), v[0]]) * a for m, a in ((6, 22), (15, 13), (50, 6), (160, 3), (600, 1.4)))
        pap = paper(h, w, 210 + i)
        d = yy - line[None]
        dry = noise(h, w, 34, 220 + i) * 9 + (pap - 0.5) * 30     # the brush skips over the paper's hollows
        a = step(-3, 3, d + dry * step(26, 0, np.abs(d)))
        spots = np.zeros((h, w), np.uint8)
        for _ in range(60):
            sx = r.integers(20, w - 20)
            cv2.circle(spots, (int(sx), int(line[sx] - abs(r.normal(0, 26)) - 8)), int(r.choice([1, 1, 2, 2, 3, 5])), 255, -1, cv2.LINE_AA)
        a = np.maximum(a, spots.astype(f32) / 255 * step(0.2, 0.5, pap))
        a[-6:] = 1
        save(f'{OUT}/edge-{i + 1}.webp', np.zeros((h, w, 3), f32), a, q=70)


cloud(); grain(); edges()
