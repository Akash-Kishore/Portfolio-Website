"""Paints the home page: sky, planet, mountains, observatory hill and foreground, each as its own layer.

Colour layers hold the light each layer takes away (black is bare paper). Alpha hides whatever is behind.
Ink layers: alpha is the ink, brightness is when it is drawn.
"""
import sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from kit import *

OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/art'
UMBER, PLUM, ORCHID, OCHRE = (0.66, 0.56, 0.48), (0.45, 0.33, 0.40), (0.82, 0.68, 0.78), (0.88, 0.70, 0.46)
SLATE, SEPIA, ROSE = (0.50, 0.47, 0.50), (0.30, 0.22, 0.22), (0.80, 0.56, 0.48)
W = 2400


def ink_save(name, ink, seed=3):
    a, t = ink.maps(seed)
    save_ink(f'{OUT}/{name}-ink.webp', a, t)
    return a, t


def sky():
    h, w = 750, 1200
    yy = np.linspace(0, 1, h, dtype=f32)[:, None]
    n = fbm(h, w, 330, 11, 6)
    clouds = step(0.0, 1.5, warp(n, 40 * fbm(h, w, 200, 12), 20 * fbm(h, w, 200, 13)))
    streak = step(0.2, 1.6, cv2.resize(fbm(h, w // 5, 70, 15, 5), (w, h), interpolation=cv2.INTER_CUBIC))
    pap = paper(h, w)
    g = 1 + 0.3 * (pap - 0.5) * 2
    low = np.clip(yy * 1.2 - 0.1, 0, 1)
    T = transmit((clouds * 0.34 * g * (0.35 + low), UMBER), (streak * 0.20 * g * (0.3 + low), ORCHID), (streak * clouds * 0.16 * g, PLUM))
    save(f'{OUT}/sky.webp', 1 - T, q=92)

    H2, W2 = 1000, 1600
    ink = Ink(H2, W2, 21)
    r = np.random.default_rng(8)

    def star(x, y, s, t, points=4):
        for k in range(points):
            a = k * np.pi / points + r.normal(0, 0.09)
            l = s * (1 if k % 2 == 0 else 0.62) * r.uniform(0.85, 1.15)
            d = np.array([np.cos(a), np.sin(a)]) * l
            ink.line([(x - d[0], y - d[1]), (x + d[0], y + d[1])], 1.9 if s > 12 else 1.4, t, t + 0.05, 0.4)
    # Lyra and Cygnus, roughly as they hang in a summer sky.
    lyra = np.array([(0, 0), (26, 34), (70, 48), (96, 150), (52, 138), (26, 34)], f32) * 1.0 + (640, 84)
    cyg = np.array([(0, 0), (92, 70), (190, 150), (300, 236)], f32) + (170, 420)
    wing = np.array([(170, 14), (92, 70), (30, 160), (0, 236)], f32) + (170, 420)
    for i, L in enumerate((lyra, cyg, wing)):
        ink.line(L, 1.0, 0.15 + i * 0.1, 0.4 + i * 0.1, 0.5, taper=False)
        for j, p in enumerate(L):
            star(p[0], p[1], 13 if j == 0 else 8, 0.2 + i * 0.1 + j * 0.03)
    for x, y, s in [(90, 130, 17), (330, 70, 9), (880, 130, 11), (1010, 60, 16), (900, 300, 8), (1290, 330, 11), (1430, 90, 24),
                    (1530, 420, 10), (40, 380, 9), (620, 420, 8), (1210, 60, 9), (450, 300, 12), (1370, 560, 8), (820, 520, 9)]:
        star(x, y, s, r.uniform(0.1, 0.8))
    ink_save('sky', ink)


def planet():
    S, R = 1100, 430
    c = S / 2
    y, x = np.mgrid[0:S, 0:S].astype(f32)
    X, Y = (x - c) / R, (y - c) / R
    d = np.hypot(X, Y)
    disc = step(1.004, 0.996, d)
    tilt = np.radians(-20)
    u, v = X * np.cos(tilt) + Y * np.sin(tilt), -X * np.sin(tilt) + Y * np.cos(tilt)
    z = np.sqrt(np.clip(1 - d ** 2, 0, 1))
    lat = v + 0.26 * z * 0.5                          # bands curve round the ball
    lat = lat + 0.05 * fbm(S, S, 170, 31) + 0.018 * fbm(S, S, 44, 32)
    band = lambda a, b, s=0.045: step(a - s, a + s, lat) * step(b + s, b - s, lat)
    light = np.clip(0.60 - 0.55 * X - 0.42 * Y + 0.25 * z, 0, 1.4)
    shade = np.clip(1.15 - light, 0, 1.3)
    g = [
        (wash(disc, 0.42, 41, 3, 0.75, 0.4, 0.55), OCHRE),
        (wash(disc * band(-0.62, -0.30, .07), 0.75, 42, 9, 0.12, 0.45, 0.6, 9), ORCHID),
        (wash(disc * band(-0.12, 0.10), 0.80, 43, 9, 0.16, 0.45, 0.6, 6), ROSE),
        (wash(disc * band(0.22, 0.32, 0.03), 0.50, 44, 9, 0.15, 0.45, 0.5, 4), UMBER),
        (wash(disc * band(0.44, 0.84, .06), 0.62, 45, 9, 0.12, 0.45, 0.6, 9), PLUM),
        (wash(disc * band(-1.2, -0.76), 0.60, 46, 9, 0.12, 0.4, 0.5, 8), UMBER),
        (wash(disc * step(0.35, 1.0, shade), 0.50, 47, 10, 0.25, 0.45, 0.4, 26), PLUM),
        (wash(disc * step(0.7, 1.2, shade), 0.55, 48, 10, 0.1, 0.5, 0.3, 22), SLATE),
    ]
    lift = 1 - 0.5 * step(0.28, 0.0, np.hypot(X + 0.42, Y + 0.45)) * disc   # a highlight dabbed out with a cloth
    T = transmit(*[(w[0] * lift, col) for w, col in g])
    save(f'{OUT}/planet.webp', 1 - T, blur(g[0][0][1], 0.8), q=84)

    # Ink covers a wider square, because the orbits reach far past the planet.
    S2 = 2048
    k, c2 = S2 / 4.6, S2 / 2                           # one planet radius in pixels
    ink = Ink(S2, S2, 51, 1)
    ink.line(arc(c2 + 7, c2 - 5, k * 1.012, k * 1.0, -130, 190, 260), 3.4, 0.0, 0.3, 1.4)
    ink.line(arc(c2 + 7, c2 - 5, k * 1.0, k * 1.01, 196, 226, 60), 2.4, 0.3, 0.33, 1.2)
    rot = -20
    ink.line(arc(c2, c2, k, k * 0.30, 0, 180, 160, rot), 3.0, 0.2, 0.42, 1.0)
    for a in range(184, 356, 9):
        ink.line(arc(c2, c2, k, k * 0.30, a, a + 5, 8, rot), 2.0, 0.30 + a / 3000, 0.31 + a / 3000, 0.3)
    ink.line(arc(c2, c2, k, k * 0.36, 90, 270, 160, rot + 90), 2.4, 0.26, 0.5, 1.0)
    for a in list(range(-84, 84, 9)):
        ink.line(arc(c2, c2, k, k * 0.36, a, a + 5, 8, rot + 90), 1.6, 0.42, 0.44, 0.3)
    ax = np.array([np.sin(np.radians(-rot)), -np.cos(np.radians(-rot))])
    side = np.array([-ax[1], ax[0]])
    ctr = np.array([c2, c2])
    for s0, s1 in ((1.0, 1.46), (-1.0, -1.36)):
        ink.line([ctr + ax * k * s0, ctr + ax * k * s1], 3.2, 0.42, 0.5, 0.6, taper=False)
    tip = ctr + ax * k * 1.5
    for s in (1, -1):
        ink.line([tip, tip - ax * 44 + side * 17 * s], 3.4, 0.5, 0.53, 0.4, taper=False)
    vec = ctr + np.array([0.52, -0.55]) * k
    ink.line([ctr, vec], 3.6, 0.5, 0.58, 0.5, taper=False)
    dv = (vec - ctr) / np.linalg.norm(vec - ctr)
    nv = np.array([-dv[1], dv[0]])
    for s in (1, -1):
        ink.line([vec, vec - dv * 36 + nv * 14 * s], 3.4, 0.57, 0.6, 0.3, taper=False)
    for i in range(9):
        a = vec + np.array([0, 1]) * i * 0.075 * k
        if a[1] < c2 + 0.03 * k:
            ink.line([a, a + (0, 13)], 1.8, 0.58, 0.62, 0.2)
    ink.line(arc(*ctr, 9, 9, 0, 350, 30), 5, 0.5, 0.51, 0.1)
    a, t = ink.maps(53)
    save_ink(f'{OUT}/planet-ink.webp', a, t)

    # The orbit, on its own so it can pass behind the planet and in front of it.
    ink = Ink(S2, S2, 57, 1)
    ink.line(arc(c2, c2, k * 2.05, k * 0.55, 12, 372, 700, rot + 6), 2.6, 0.0, 1.0, 1.3, taper=False)
    ink.line(arc(c2, c2, k * 1.72, k * 0.45, 40, 400, 600, rot + 6), 1.4, 0.0, 1.0, 1.0, gaps=0.12)
    for a in range(0, 360, 6):
        p, q_ = arc(c2, c2, k * 2.05, k * 0.55, a, a, 1, rot + 6)[0], arc(c2, c2, k * (2.09 if a % 30 else 2.13), k * (0.565 if a % 30 else 0.58), a, a, 1, rot + 6)[0]
        ink.line([p, q_], 1.5, a / 360, a / 360 + 0.01, 0.2, taper=False)
    a, t = ink.maps(58)
    save_ink(f'{OUT}/orbit-ink.webp', a, t)


def ridge(peaks, h, seed, rough=1.0):
    """Skyline from (x, y, slope-left, slope-right) peaks, and which side of its peak each point is on."""
    x = np.arange(W, dtype=f32)
    best, own = np.full(W, 1e9, f32), np.zeros(W, f32)
    for px, py, sl, sr in peaks:
        yk = py + np.where(x < px, (px - x) * sl, (x - px) * sr)
        own = np.where(yk < best, px, own)
        best = np.minimum(best, yk)
    r = np.random.default_rng(seed)
    n = sum(np.interp(x, np.linspace(0, W, m), r.standard_normal(m)) * a for m, a in ((14, 16), (40, 9), (110, 4.5), (300, 1.8)))
    return best + n * rough, own


def mountains():
    h = 800
    yy, xx = np.mgrid[0:h, 0:W].astype(f32)
    back, _ = ridge([(260, 250, .42, .40), (900, 300, .36, .34), (1500, 235, .42, .40), (2160, 200, .44, .5)], h, 61, 1.1)
    front, own = ridge([(80, 330, .5, .44), (620, 300, .5, .42), (1180, 400, .4, .36), (1760, 330, .46, .48), (2330, 350, .5, .5)], h, 62, 1.3)
    mist = lambda top, d: np.clip(1 - (yy - top - 30) / d, 0, 1) ** 1.3
    mb, mf = step(-1, 1, yy - back[None]), step(-1, 1, yy - front[None])
    wob = 60 * noise(h, W, 90, 64) + 26 * noise(h, W, 30, 65)
    side = step(-26, 26, xx - own[None] - wob * np.clip((yy - front[None]) / 120, 0.1, 1.4) - (yy - front[None]) * 0.10)
    scree = step(0.1, 1.2, warp(fbm(h, W, 60, 66, 4), (yy - front[None]) * 0.6, np.zeros_like(yy)))
    a = wash(mb, 0.36 * mist(back[None], 330), 67, 5, 0.5)
    a2 = wash(mb, 0.20 * mist(back[None], 200), 68, 9, 0.2)
    b = wash(mf, 0.30 * mist(front[None], 380), 69, 5, 0.6)
    s = wash(mf * side, 0.62 * mist(front[None], 330), 70, 6, 0.45, 0.5)
    s2 = wash(mf * side * scree, 0.40 * mist(front[None], 260), 71, 6, 0.1, 0.6, 0.5, 4)
    s3 = wash(mf * (1 - side) * scree, 0.16 * mist(front[None], 220), 72, 6, 0.1, 0.6, 0.5, 5)
    T = transmit((a[0] * (1 - mf * 0.75), SLATE), (a2[0] * (1 - mf * 0.75), ORCHID), (b[0], UMBER), (s[0], PLUM), (s2[0], SLATE), (s3[0], PLUM))
    cover = np.clip(np.maximum(a[1] * 0.92, b[1]), 0, 1)
    save(f'{OUT}/mountains.webp', 1 - T, cover, q=80)
    ink = Ink(h, W, 73)
    xs = np.arange(0, W, 6)
    for x0, x1, t, src, wd in [(40, 420, .0, back, 2.0), (1330, 1700, .2, back, 2.0), (1960, 2330, .35, back, 2.4),
                               (430, 900, .1, front, 3.0), (1010, 1290, .4, front, 2.2), (1580, 2010, .5, front, 3.0), (2240, 2395, .7, front, 2.6), (0, 150, .6, front, 2.6)]:
        q = xs[(xs >= x0) & (xs <= x1)]
        ink.line(np.c_[q, src[q] - 2], wd, t, t + 0.3, 0.8, gaps=0.13)
    ink_save('mountains', ink, 74)


def hill():
    h = 900
    yy, xx = np.mgrid[0:h, 0:W].astype(f32)
    x = np.arange(W, dtype=f32)
    r = np.random.default_rng(80)
    top = 640 - 250 * np.exp(-((x - 1560) / 420) ** 2) - 60 * np.exp(-((x - 560) / 380) ** 2) - 70 * np.exp(-((x - 2350) / 240) ** 2)
    top += sum(np.interp(x, np.linspace(0, W, m), r.standard_normal(m)) * a for m, a in ((18, 9), (70, 4), (240, 1.6)))
    cx, gy = 1590, 402                                 # centre of the dome, ground line
    mh = step(-1, 1, yy - top[None])
    F = lambda p: fill(h, W, p)
    box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    dR, dy = 104, gy - 118
    dome = np.vstack([arc(cx, dy, dR, dR * 1.02, 180, 360, 80), [(cx + dR, dy + 4), (cx - dR, dy + 4)]])
    drum, cornice = box(cx - 98, dy + 2, cx + 98, gy + 40), box(cx - 112, dy - 2, cx + 112, dy + 13)
    wing, roof = box(cx - 372, gy - 74, cx - 98, gy + 46), [(cx - 386, gy - 72), (cx - 360, gy - 108), (cx - 98, gy - 108), (cx - 98, gy - 72)]
    sx = cx - 420
    tower, sdome = box(sx - 48, gy - 96, sx + 48, gy + 52), np.vstack([arc(sx, gy - 96, 52, 54, 180, 360, 50)])
    east, eroof = box(cx + 98, gy - 46, cx + 246, gy + 50), [(cx + 98, gy - 72), (cx + 236, gy - 72), (cx + 258, gy - 44), (cx + 98, gy - 44)]
    shapes = [dome, drum, cornice, wing, roof, tower, sdome, east, eroof]
    body = np.max([F(s) for s in shapes], 0)
    slit = np.vstack([arc(cx + 8, dy, 30, dR * 1.05, 205, 300, 30), [(cx + 40, dy), (cx + 6, dy)]])
    scope = [(cx + 6, dy - 74), (cx + 22, dy - 88), (cx + 92, dy - 176), (cx + 74, dy - 188)]
    shade = np.max([F(np.vstack([arc(cx, dy, dR, dR * 1.02, 285, 360, 40), arc(cx - 16, dy, dR * 0.62, dR, 360, 285, 40)])),
                    F(box(cx + 34, dy + 12, cx + 98, gy + 44)), F(box(cx - 372, gy - 74, cx - 98, gy - 60)), F(box(sx + 12, gy - 94, sx + 48, gy + 52)),
                    F(np.vstack([arc(sx, gy - 96, 52, 54, 290, 360, 30), arc(sx - 4, gy - 96, 28, 54, 360, 290, 30)])), F(box(cx + 190, gy - 44, cx + 246, gy + 50))], 0)

    def window(wx, wy, ww, wh):
        return np.vstack([arc(wx, wy, ww, ww, 180, 360, 20), [(wx + ww, wy + wh), (wx - ww, wy + wh)]])
    wins = [window(cx - 338 + i * 48, gy - 30, 11, 40) for i in range(5)] + [window(cx - 50 + i * 50, dy + 48, 12, 38) for i in range(3)] \
        + [window(sx, gy - 48, 12, 40)] + [window(cx + 128 + i * 46, gy - 14, 10, 30) for i in range(3)]
    glow = np.max([F(q) for q in wins] + [F(slit)], 0)

    # Silver oaks: tall, thin and loose, as they grow on the hills around Bangalore.
    def tree(tx, ty, H, seed, spread=0.17):
        rr, m = np.random.default_rng(seed), np.zeros((h, W), np.uint8)
        cv2.line(m, (int(tx), int(ty)), (int(tx + H * 0.02), int(ty - H)), 255, max(int(H * 0.018), 1), cv2.LINE_AA)
        for _ in range(int(H * 1.5)):
            u = rr.beta(1.7, 1.5)
            half = H * spread * (np.sin(np.pi * min(u * 0.92 + 0.1, 1)) ** 0.8) * rr.uniform(0.25, 1)
            px, py = tx + rr.choice([-1, 1]) * half * rr.random() ** 0.6, ty - H * (0.16 + 0.86 * u)
            cv2.ellipse(m, (int(px), int(py)), (int(rr.uniform(2.5, 4.5) + H * 0.022), int(rr.uniform(1.4, 2.6) + H * 0.010)), rr.uniform(-40, 40), 0, 360, 255, -1, cv2.LINE_AA)
        return m.astype(f32) / 255
    spec = [(cx + 318, gy + 62, 250, 1), (cx + 372, gy + 80, 190, 2), (cx + 288, gy + 60, 150, 3), (cx - 520, gy + 92, 220, 4), (cx - 566, gy + 106, 160, 5),
            (cx - 150, gy + 60, 88, 6), (cx + 440, gy + 128, 130, 7), (cx - 640, gy + 160, 118, 8)]
    trees = np.max([tree(*s) for s in spec], 0)
    fade = np.clip(1 - (yy - top[None] - 60) / 300, 0, 1) ** 1.2
    meadow = step(0.2, 1.3, warp(fbm(h, W, 70, 82, 5), np.zeros_like(yy), (xx - 1500) * 0.05))
    g1 = wash(mh, 0.42 * fade, 83, 5, 0.5)
    g2 = wash(mh * meadow, 0.42 * fade, 84, 8, 0.08, 0.6, 0.5, 7)
    g3 = wash(mh * step(1400, 2100, xx + yy * 0.5), 0.35 * fade, 85, 8, 0.3)
    b1 = wash(body, 0.22, 86, 1.6, 0.9, 0.35, 0.4)
    b2 = wash(shade, 0.62, 87, 1.8, 0.5, 0.4, 0.4)
    rf = wash(np.maximum(F(dome), np.maximum(F(sdome), np.maximum(F(roof), F(eroof)))), 0.46, 88, 1.6, 0.8, 0.45, 0.5)
    gl = wash(glow, 1.05, 89, 1.0, 0.4, 0.2, 0.2)
    halo = blur(glow, 14) * 0.5
    sc = wash(F(scope), 0.95, 90, 1.0, 0.6)
    t1 = wash(trees, 1.15, 91, 3, 0.6, 0.45, 0.25)
    t2 = wash(trees * step(-0.2, 0.6, noise(h, W, 24, 92)), 0.7, 93, 3, 0.3, 0.45, 0.3)
    under = 1 - body * 0.94
    T = transmit((g1[0] * under, UMBER), (g2[0] * under, PLUM), (g3[0] * under, SLATE), (b1[0], UMBER), (b2[0], PLUM), (rf[0], PLUM),
                 (gl[0] + halo * 0.5, OCHRE), (sc[0], SEPIA), (t1[0], SLATE), (t2[0], PLUM))
    cover = np.clip(np.max([g1[1], b1[1], sc[1], t1[1] * 0.75], 0), 0, 1)
    save(f'{OUT}/hill.webp', 1 - T, cover, q=82)

    ink = Ink(h, W, 95)
    L = lambda p, wd=2.0, t=0.2, dt=0.1, **k: ink.line(p, wd, t, t + dt, k.pop('jitter', 0.7), **k)
    L(arc(cx + 2, dy, dR, dR * 1.03, 182, 358, 90), 2.8, 0.0, 0.18)
    L([(cx - 114, dy), (cx + 114, dy)], 2.4, 0.15); L([(cx - 112, dy + 13), (cx + 112, dy + 12)], 1.8, 0.18)
    for s in (-98, 98): L([(cx + s, dy + 13), (cx + s, gy + 44)], 2.2, 0.22)
    for k in (-0.62, -0.25, 0.72): L(arc(cx, dy, dR * abs(k), dR * 1.02, 180 if k < 0 else 360, 270, 40), 1.3, 0.2)
    L(slit, 1.8, 0.2, closed=True); L(scope, 2.0, 0.26, closed=True)
    L([(cx - 386, gy - 72), (cx - 360, gy - 108), (cx - 104, gy - 109)], 2.2, 0.3); L([(cx - 390, gy - 72), (cx - 100, gy - 72)], 2.0, 0.32)
    L([(cx - 370, gy + 40), (cx - 100, gy + 42)], 1.6, 0.4)
    L(arc(sx, gy - 96, 53, 55, 180, 360, 50), 2.4, 0.36); L([(sx - 56, gy - 96), (sx + 56, gy - 96)], 2.0, 0.4)
    for s in (-48, 48): L([(sx + s, gy - 94), (sx + s, gy + 48)], 2.0, 0.42)
    L([(sx, gy - 150), (sx, gy - 178)], 1.6, 0.44); L([(cx, dy - dR), (cx, dy - dR - 22)], 1.6, 0.2)
    L([(cx + 98, gy - 72), (cx + 236, gy - 72), (cx + 258, gy - 44), (cx + 100, gy - 44)], 2.0, 0.34); L([(cx + 246, gy - 44), (cx + 246, gy + 48)], 2.0, 0.4)
    for i, q in enumerate(wins): L(q, 1.4, 0.4 + i * 0.015, 0.04, closed=True, jitter=0.4)
    for k in range(5): L([(cx - 26 - k * 7, gy + 50 + k * 9), (cx + 40 + k * 7, gy + 50 + k * 9)], 1.5, 0.5 + k * 0.01, 0.03)
    xs = np.arange(0, W, 6)
    for x0, x1, t in [(0, 330, .5), (420, 1010, .55), (1900, 2190, .6), (2260, 2395, .7)]:
        q = xs[(xs >= x0) & (xs <= x1)]
        L(np.c_[q, top[q] - 2], 2.6, t, 0.2, gaps=0.12)
    rr = np.random.default_rng(97)
    for tx, ty, H, sd in spec:
        L([(tx, ty), (tx + H * 0.01, ty - H * 0.5), (tx + H * 0.02, ty - H * 1.02)], 1.5, 0.6, 0.12, gaps=0.15)
        for _ in range(int(H / 11)):
            u = rr.uniform(0.25, 0.95); s = rr.choice([-1, 1]); l = H * 0.12 * np.sin(np.pi * u) + 4
            L([(tx + s * 2, ty - H * u), (tx + s * l, ty - H * u - l * 0.55)], 1.2, 0.68, 0.1, jitter=0.5)
    for _ in range(170):
        gx = rr.uniform(0, W); gy2 = np.interp(gx, x, top) + rr.uniform(20, 170)
        L([(gx, gy2), (gx + rr.uniform(-7, 9), gy2 - rr.uniform(8, 22))], 1.1, 0.75, 0.1, jitter=0.3)
    ink_save('hill', ink, 98)


def front():
    h = 700
    yy, xx = np.mgrid[0:h, 0:W].astype(f32)
    x = np.arange(W, dtype=f32)
    r = np.random.default_rng(110)
    top = 470 - 170 * np.exp(-((x - 60) / 330) ** 2) - 150 * np.exp(-((x - 2360) / 330) ** 2) + 50 * np.exp(-((x - 1250) / 500) ** 2)
    top += sum(np.interp(x, np.linspace(0, W, m), r.standard_normal(m)) * a for m, a in ((22, 9), (90, 4), (300, 2)))
    grass = np.zeros((h, W), np.uint8)
    for _ in range(5200):
        gx = r.uniform(-10, W + 10)
        b = np.interp(gx, x, top) + r.uniform(-4, 130)
        l, lean = r.uniform(16, 62) * (1.25 if gx < 500 or gx > 1950 else 0.8), r.normal(7, 12)
        p = np.array([(gx, b), (gx + lean * 0.35, b - l * 0.6), (gx + lean, b - l)], f32)
        cv2.polylines(grass, [np.round(p * 8).astype(np.int32)], False, 255, int(r.choice([1, 1, 2, 3])), cv2.LINE_AA, 3)
    grass = grass.astype(f32) / 255
    ground = np.maximum(step(-1, 1, yy - top[None]), grass)
    fade = np.clip((yy - top[None] + 70) / 190, 0.25, 1)
    a = wash(ground, 0.50 * fade, 111, 2.5, 0.35, 0.5, 0.5)
    b = wash(ground * step(-0.1, 1.2, fbm(h, W, 120, 112)), 0.42 * fade, 113, 7, 0.12, 0.55, 0.5, 4)
    c = wash(ground * step(0.5, 1.0, (yy - top[None]) / 210), 0.42, 114, 12, 0.1, 0.4, 0.4, 14)
    T = transmit((a[0], PLUM), (b[0], SLATE), (c[0], SEPIA))
    save(f'{OUT}/front.webp', 1 - T, np.clip(a[1], 0, 1), q=78)
    ink = Ink(h, W, 116)
    for _ in range(130):
        gx = r.choice([r.uniform(0, 640), r.uniform(1800, W), r.uniform(0, W)])
        b0 = np.interp(gx, x, top) + r.uniform(0, 70)
        l, lean = r.uniform(34, 104), r.normal(10, 16)
        t = r.uniform(0.3, 0.9)
        p = [(gx, b0), (gx + lean * 0.3, b0 - l * 0.55), (gx + lean, b0 - l)]
        ink.line(p, r.uniform(1.2, 2.4), t, t + 0.08, 0.4)
        if r.random() < 0.3:
            for k in range(5):
                s = p[2][0] - lean * 0.08 * k, p[2][1] + 6 * k
                ink.line([s, (s[0] + (5 if k % 2 else -5), s[1] - 6)], 1.8, t + 0.08, t + 0.1, 0.2)
    ink_save('front', ink, 117)


if __name__ == '__main__':
    with ThreadPoolExecutor(5) as ex:
        for f in [ex.submit(fn) for fn in (sky, planet, mountains, hill, front)]:
            f.result()
