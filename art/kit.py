"""Shared tools for painting the site's artwork: noise, watercolour washes and hand-drawn ink."""
import cv2
import numpy as np

f32 = np.float32


def noise(h, w, cell, seed):
    """Smooth random field, roughly -1 to 1, with features about `cell` pixels wide."""
    r = np.random.default_rng(seed)
    gh, gw = int(h / cell) + 5, int(w / cell) + 5
    big = cv2.resize(r.standard_normal((gh, gw)).astype(f32), (int(gw * cell), int(gh * cell)), interpolation=cv2.INTER_CUBIC)
    o = int(cell * 1.5)
    return big[o:o + h, o:o + w]


def fbm(h, w, cell, seed, octaves=5, gain=0.5):
    out, amp, total = np.zeros((h, w), f32), 1.0, 0.0
    for i in range(octaves):
        c = cell / 2 ** i
        if c < 1.5:
            break
        out += amp * noise(h, w, c, seed + i * 101)
        total += amp ** 2
        amp *= gain
    return out / np.sqrt(total)


def blur(a, s):
    return cv2.GaussianBlur(a, (0, 0), s)


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def warp(a, dx, dy):
    h, w = a.shape[:2]
    x, y = np.meshgrid(np.arange(w, dtype=f32), np.arange(h, dtype=f32))
    return cv2.remap(a, x + dx.astype(f32), y + dy.astype(f32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def paper(h, w, seed=5):
    """Cold-press paper height, 0 to 1."""
    p = 0.55 * noise(h, w, 5, seed) + 0.45 * noise(h, w, 2.6, seed + 1) + 0.35 * noise(h, w, 13, seed + 2)
    return np.clip(0.5 + p * 0.24, 0, 1).astype(f32)


def wash(mask, density, seed, wobble=5, edge=1.0, grain=0.35, pool=0.5, soft=0.0, bloom=0.35):
    """One layer of paint: ragged at the edges, darker where it dried last, pooled and granulated."""
    h, w = mask.shape
    m = warp(mask.astype(f32), wobble * fbm(h, w, 70, seed) + wobble * 0.35 * noise(h, w, 9, seed + 7),
             wobble * fbm(h, w, 70, seed + 3) + wobble * 0.35 * noise(h, w, 9, seed + 8))
    if soft:
        m = blur(m, soft)
    pap = paper(h, w)
    crisp = step(0.38, 0.62, blur(m, 1.0) + (pap - 0.5) * 0.22) if not soft else m
    n = fbm(h, w, 260, seed + 20)
    pools = np.clip(1 + pool * n + pool * 0.5 * fbm(h, w, 60, seed + 30), 0.2, 2.2)
    rim = crisp * (1 - blur(crisp, 11)) * 1.5 + crisp * (1 - blur(crisp, 3)) * 1.3
    run = np.exp(-((fbm(h, w, 180, seed + 40) - 0.55) / 0.045) ** 2) * bloom  # a tide line where wet met damp
    d = density * (crisp * pools + rim * edge + crisp * run) * (1 + grain * (pap - 0.5) * 2)
    return np.clip(d, 0, None).astype(f32), crisp


def absorb(rgb):
    return -np.log(np.array(rgb, f32))


def transmit(*glazes):
    """Light left after passing through (density, colour) glazes."""
    total = sum(d[..., None] * absorb(c) for d, c in glazes)
    return np.exp(-total)


def save_ink(path, a, t):
    """Alpha is the ink itself, brightness is when it is drawn."""
    save(path, np.dstack([t, t, t]), a, q=88)


class Ink:
    """Pen lines with changing pressure. Remembers when each point is drawn, so the site can draw them again."""

    def __init__(self, h, w, seed=1, ss=2):
        self.h, self.w, self.ss = h, w, ss
        self.a = np.zeros((h * ss, w * ss), np.uint8)
        self.t = np.zeros((h * ss, w * ss), np.uint8)
        self.r = np.random.default_rng(seed)

    def line(self, pts, width=2.2, t0=0.0, t1=1.0, jitter=1.0, gaps=0.0, taper=True, closed=False):
        pts = np.asarray(pts, f32)
        if closed:
            pts = np.vstack([pts, pts[:3]])
        seg = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
        L = seg[-1]
        if L < 1:
            return
        n = max(int(L * self.ss / 0.9), 4)
        s = np.linspace(0, L, n)
        x, y = np.interp(s, seg, pts[:, 0]), np.interp(s, seg, pts[:, 1])
        k = max(int(L / 26) + 3, 4)

        def wob(m):
            return np.interp(s, np.linspace(0, L, m), self.r.standard_normal(m))
        if len(pts) > 2:
            g = max(int(3 * self.ss), 1)
            ker = np.ones(g) / g
            x[g:-g], y[g:-g] = np.convolve(x, ker, 'same')[g:-g], np.convolve(y, ker, 'same')[g:-g]
        x, y = x + jitter * wob(k) * 0.8, y + jitter * wob(k) * 0.8
        p = np.clip(0.78 + 0.3 * wob(max(k // 2, 3)) + 0.1 * wob(k * 3), 0.25, 1.5)
        if taper:
            e = min(0.18, 26 / L)
            u = s / L
            p *= np.clip(np.minimum(u, 1 - u) / e, 0.12, 1) ** 0.7
        if gaps:
            hole = np.interp(s, np.linspace(0, L, max(int(L / 60), 3)), self.r.random(max(int(L / 60), 3)))
            p *= hole > gaps
        rad = p * width * self.ss / 2
        t = (t0 + (t1 - t0) * s / L) * 254 + 1
        for xi, yi, ri, ti in zip(x * self.ss, y * self.ss, rad, t):
            if ri < 0.18:
                continue
            c = (int(xi * 16), int(yi * 16))
            cv2.circle(self.a, c, int(max(ri, 0.5) * 16), int(min(255, 255 * min(1, ri / 0.55))), -1, cv2.LINE_AA, 4)
            cv2.circle(self.t, c, int((ri + 5) * 16), int(ti), -1, cv2.LINE_8, 4)

    def maps(self, seed=3):
        a = cv2.resize(self.a, (self.w, self.h), interpolation=cv2.INTER_AREA).astype(f32) / 255
        t = self.t[::self.ss, ::self.ss].astype(f32) / 255
        dry = step(-1.5, -0.4, noise(self.h, self.w, 3.2, seed) + 0.6 * noise(self.h, self.w, 24, seed + 1))
        return a * (0.55 + 0.45 * dry), t


def fill(h, w, pts):
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.round(np.asarray(pts, f32) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m.astype(f32) / 255


def arc(cx, cy, rx, ry, a0, a1, n=80, rot=0.0):
    a = np.radians(np.linspace(a0, a1, n))
    x, y = rx * np.cos(a), ry * np.sin(a)
    c, s = np.cos(np.radians(rot)), np.sin(np.radians(rot))
    return np.c_[cx + x * c - y * s, cy + x * s + y * c].astype(f32)


def save(path, rgb, alpha=None, q=82, lossless=False):
    from PIL import Image
    a = np.clip(rgb * 255 + 0.5, 0, 255).astype(np.uint8)
    if alpha is not None:
        a = np.dstack([a, np.clip(alpha * 255 + 0.5, 0, 255).astype(np.uint8)])
    Image.fromarray(a).save(path, quality=q, lossless=lossless, exact=True, method=6)
