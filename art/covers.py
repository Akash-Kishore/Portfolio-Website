"""Engraves the five project covers. Every shade is made of lines that swell and thin, as on an old banknote."""
import html
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
import numba as nb
import numpy as np
from PIL import Image
from kit import *

OUT, TMP = 'public/covers', sys.argv[1]
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
CREAM, BLACK = '#efe6d6', '#17121a'


def engrave(tone, phase, wob=0.12, seed=1):
    """Ink coverage: line thickness follows `tone`, line position follows `phase` (one line per unit)."""
    h, w = tone.shape
    p = phase + wob * noise(h, w, 60, seed) + wob * 0.3 * noise(h, w, 12, seed + 1)
    gy, gx = np.gradient(p)
    aa = np.clip(np.hypot(gx, gy) * 2, 0.02, 0.9)
    d = np.abs(p - np.floor(p) - 0.5) * 2
    return np.clip((np.clip(tone, 0, 1) - d) / aa + 0.5, 0, 1) * step(0.02, 0.07, tone)


def grid(h, w):
    y, x = np.mgrid[0:h, 0:w].astype(f32)
    return x, y


def tint(name, a, colour):
    c = tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5))
    a = cv2.resize(a.astype(f32), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    Image.fromarray(np.dstack([np.full(a.shape, v, np.uint8) for v in c] + [np.clip(a * 255, 0, 255).astype(np.uint8)])).save(f'{TMP}/{name}.png')


def line(img, pts, wd, v=1.0, closed=False):
    m = np.zeros(img.shape, np.uint8)
    cv2.polylines(m, [np.round(np.asarray(pts, f32) * 8).astype(np.int32)], closed, 255, wd, cv2.LINE_AA, 3)
    m = m.astype(f32) / 255
    img[:] = img * (1 - m) + v * m


def area(img, pts, v=1.0):
    m = fill(*img.shape, pts)
    img[:] = img * (1 - m) + v * m
    return m


# ---------------------------------------------------------------- 1. a flood at night
@nb.njit(fastmath=True)
def sea(x, z):
    h, a, f = 0.0, 0.62, 0.42
    for i in range(6):
        th = 1.35 + 0.55 * np.sin(i * 2.3)
        s = np.sin((x * np.cos(th) + z * np.sin(th)) * f + i * 1.9 + 0.5 * np.sin(x * 0.21 + i))
        h += a * (1 - abs(s)) ** 2.2
        a *= 0.52
        f *= 1.83
    return h


@nb.njit(parallel=True, fastmath=True)
def ocean(h, w, hor):
    tone, phase = np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
    for j in nb.prange(h):
        for i in range(w):
            dx, dy = (i - w * 0.5) / w * 1.25, -(j - hor) / w * 1.25
            t, hit = 0.4, False
            for _ in range(150):
                y = 2.05 + dy * t
                k = y - sea(dx * t, t)
                if k < 0.002 * t:
                    hit = True
                    break
                t += max(k * 0.42, 0.004 * t)
                if t > 70:
                    break
            if not hit:
                continue
            X, e = dx * t, 0.02 + 0.004 * t
            y = sea(X, t)
            nx, nz = y - sea(X + e, t), y - sea(X, t + e)
            n = np.sqrt(nx * nx + nz * nz + e * e)
            lit = (nx * 0.18 + e * 0.40 + nz * 0.90) / n
            tone[j, i] = 0.10 + 0.85 * max(lit, 0.0) ** 1.5 + 0.8 * max(y - 0.98, 0.0) ** 1.4
            phase[j, i] = np.log(t) * 46 - y * 13
    return tone, phase


def weather():
    h, w = 1900, 1640
    hor = 830
    x, y = grid(h, w)
    tone, ph = ocean(h, w, hor)
    water = tone > 0
    mx, my = 1060, 400
    d = np.hypot(x - mx, y - my)
    cl = fbm(h, w, 430, 5, 5)
    cl = warp(cl, 120 * noise(h, w, 300, 6), 30 * noise(h, w, 200, 7))
    bank = step(0.0, 1.1, cl)
    glow = np.exp(-np.clip(d - 190, 0, None) / 330)
    sky = 0.10 + 0.62 * glow * (1 - 0.75 * bank) + 0.34 * bank * np.clip(1.2 - y / hor, 0.2, 1)
    a = engrave(np.where(water, 0, sky), y / 13.5 + 2.0 * bank, 0.10, 8)
    a = np.where(water, engrave(np.clip(tone, 0, 1), ph, 0.05, 9), a)
    moon = step(192, 189, d) * (1 - 0.0)
    crater = step(0.35, 1.1, fbm(h, w, 90, 12, 4)) * 0.5 + 0.35 * step(40, 190, x - mx + 0.4 * (y - my))
    a = a * (1 - moon * ~water) + moon * ~water * (1 - engrave(crater, (x + y) / 11.0, 0.05, 13))
    a *= 1 - step(204, 200, d) * step(189, 193, d)
    # The gauge post, with the water already past its flood mark.
    X, top, bot = 300, 330, 1480
    foot = water & (y > 1290 + 26 * np.sin(x / 37))
    post = np.zeros((h, w), f32)
    area(post, [(X, top), (X + 128, top), (X + 128, bot), (X, bot)])
    face = np.ones((h, w), f32)
    for i in range(34):
        yy = top + 34 + i * 32
        line(face, [(X, yy), (X + (128 if i % 5 == 0 else 58), yy)], 9 if i % 5 == 0 else 5, 0)
    area(face, [(X + 128, top), (X + 100, top), (X + 100, bot), (X + 128, bot)], 0.0)
    line(face, [(X, top), (X, bot)], 6, 0)
    m = post * ~foot
    halo = blur(cv2.dilate(m, np.ones((15, 15))), 1.5) * ~foot
    a = a * (1 - halo) + m * face
    tint('weather', a, '#9cc3cf')


# ---------------------------------------------------------------- 2. a qubit that will not sit still
def qubit():
    h = w = 1700
    x, y = grid(h, w)
    c, R = w / 2, 560
    X, Y = (x - c) / R, (y - c) / R
    d = np.hypot(X, Y)
    z = np.sqrt(np.clip(1 - d * d, 0, 1))
    ax = np.array([0.34, -0.80, 0.50]); ax /= np.linalg.norm(ax)
    lat = np.arccos(np.clip(X * ax[0] + Y * ax[1] + z * ax[2], -1, 1))
    lit = np.clip(-0.52 * X - 0.55 * Y + 0.66 * z, 0, 1)
    dark = np.clip(1.02 - lit * 1.12, 0.03, 0.97)
    ball = engrave(dark, lat * 78 / np.pi, 0.0, 20)
    lon = np.arctan2(X * 0.9 + Y * 0.35, z)
    ball = np.maximum(ball, engrave(np.clip(dark - 0.55, 0, 1) * 1.1, lon * 26 + lat * 5, 0.0, 21))
    inside = step(1.0, 0.996, d)
    th = np.arctan2(Y, X)
    rip = d * 27 + 0.75 * np.sin(5 * th + d * 5) * np.clip(d - 1, 0, 1) * 1.6 + 0.25 * noise(h, w, 240, 22)
    back = engrave(np.clip(0.60 - (d - 1) * 1.05, 0, 0.55), rip, 0.0, 23) * step(1.03, 1.045, d)
    a = ball * inside + back * (1 - inside)
    line(a, arc(c, c, R, R, 0, 360, 400), 7, 1)
    # Its state wanders in widening loops around the axis.
    u = np.cross(ax, [0, 0, 1.0]); u /= np.linalg.norm(u)
    v = np.cross(ax, u)
    t = np.linspace(0, 7.2 * np.pi, 900)
    open_ = 0.12 + 0.72 * (t / t[-1]) + 0.05 * np.sin(t * 2.7)
    P = np.cos(open_)[:, None] * ax + np.sin(open_)[:, None] * (np.cos(t)[:, None] * u + np.sin(t)[:, None] * v)
    vis = P[:, 2] > 0
    pts = np.c_[c + P[:, 0] * R, c + P[:, 1] * R]
    runs = np.split(np.arange(len(t)), np.where(np.diff(vis.astype(int)))[0] + 1)
    for wd, val in ((26, 0), (11, 1)):
        for q in runs:
            if vis[q[0]] and len(q) > 2:
                line(a, pts[q], wd, val)

    def arrow(p0, p1, wd, head):
        p0, p1 = np.array(p0, float), np.array(p1, float)
        e = (p1 - p0) / np.linalg.norm(p1 - p0); s = np.array([-e[1], e[0]])
        for g, val in ((9, 0), (0, 1)):
            area(a, [p0 - s * (wd / 2 + g), p1 - e * head - s * (wd / 2 + g), p1 - e * head + s * (wd / 2 + g), p0 + s * (wd / 2 + g)], val)
            area(a, [p1 + e * g * 2, p1 - e * (head + g) + s * (head * 0.42 + g), p1 - e * (head + g) - s * (head * 0.42 + g)], val)
    c2 = np.array([c, c]); d2 = ax[:2] / np.linalg.norm(ax[:2])
    arrow(c2 + d2 * R * 0.80, c2 + d2 * R * 1.42, 20, 92)
    line(a, [c2 - d2 * R * 1.0, c2 - d2 * R * 1.36], 20, 1)
    line(a, arc(*(c2 - d2 * R * 1.36), 17, 17, 0, 360, 40), 26, 1)
    e = pts[-1] if vis[-1] else pts[np.where(vis)[0][-1]]
    for rad, val in ((40, 0), (27, 1)):
        line(a, arc(*e, rad / 2, rad / 2, 0, 360, 40), rad, val)
    tint('qubit', a, '#2a1230')


# ---------------------------------------------------------------- 3. a circuit, written like music
def quest():
    h, w = 1500, 1640
    x, y = grid(h, w)
    a = np.zeros((h, w), f32)
    cx, cy = w / 2, 640
    d = np.hypot(x - cx, y - cy)
    th = np.arctan2(y - cy, x - cx)
    metal = 0.5 + 0.42 * np.cos(th * 2 + 1.1) + 0.20 * np.cos(th * 4 + 0.4)
    ring = step(470, 473, d) * step(600, 597, d)
    round_ = np.clip(metal * (0.55 + 0.5 * np.cos((d - 520) / 48)), 0.06, 0.95)
    a += ring * engrave(round_, d / 10.5, 0.0, 30)
    for r in (470, 600, 616):
        line(a, arc(cx, cy, r, r, 0, 360, 400), 7 if r != 616 else 4, 1)
    face = step(462, 459, d)
    a += face * engrave(np.clip(0.34 * step(200, 460, d) * (0.6 + 0.5 * np.cos(th - 0.8)), 0, 1), th * 170 / (2 * np.pi) * 2, 0.0, 31)
    ccy = cy + 150
    for i in range(41):
        t = np.radians(200 + i * 140 / 40)
        r0, r1 = 400, 400 - (74 if i % 10 == 0 else 48 if i % 5 == 0 else 30)
        line(a, [(cx + r0 * np.cos(t), ccy + r0 * np.sin(t)), (cx + r1 * np.cos(t), ccy + r1 * np.sin(t))], 11 if i % 10 == 0 else 5, 1)
    line(a, arc(cx, ccy, 402, 402, 199, 341, 200), 9, 1)
    line(a, arc(cx, ccy, 300, 300, 199, 341, 200), 4, 1)
    t = np.radians(303)
    n = np.array([np.cos(t), np.sin(t)]); s = np.array([-n[1], n[0]]); o = np.array([cx, ccy])
    area(a, [o - n * 90 - s * 13, o + n * 372, o - n * 90 + s * 13], 1)
    for r, v in ((44, 1), (20, 0)):
        area(a, arc(cx, ccy, r, r, 0, 360, 80), v)
    # Three wires with their gates.
    for i, yy in enumerate((1310, 1390, 1470)):
        for k in (0,):
            line(a, [(40, yy), (w - 40, yy)], 6, 1)
    f = cv2.FONT_HERSHEY_COMPLEX

    def gate(gx, gy, t_):
        area(a, [(gx - 34, gy - 32), (gx + 34, gy - 32), (gx + 34, gy + 32), (gx - 34, gy + 32)], 0)
        line(a, [(gx - 34, gy - 32), (gx + 34, gy - 32), (gx + 34, gy + 32), (gx - 34, gy + 32)], 6, 1, True)
        (tw, tt), _ = cv2.getTextSize(t_, f, 1.45, 4)
        m = np.zeros(a.shape, np.uint8); cv2.putText(m, t_, (int(gx - tw / 2), int(gy + tt / 2)), f, 1.45, 255, 4, cv2.LINE_AA)
        a[:] = np.maximum(a, m.astype(f32) / 255)
    for gx, i, t_ in ((170, 0, 'H'), (560, 1, 'X'), (900, 0, 'T'), (1130, 2, 'H'), (1430, 1, 'Z')):
        gate(gx, (1310, 1390, 1470)[i], t_)
    for gx, i, j in ((360, 0, 1), (740, 1, 2), (1280, 0, 2)):
        ys = (1310, 1390, 1470)
        line(a, [(gx, ys[i]), (gx, ys[j] + 24)], 6, 1)
        area(a, arc(gx, ys[i], 13, 13, 0, 360, 40), 1)
        line(a, arc(gx, ys[j], 24, 24, 0, 360, 60), 6, 1)
    tint('quest', a, '#1c130c')


# ---------------------------------------------------------------- 4. teaching a machine to see
def signs():
    h, w = 1760, 1640
    x, y = grid(h, w)
    cx, cy = w / 2, 800
    th, d = np.arctan2(y - cy, x - cx), np.hypot(x - cx, y - cy)
    ray = 0.55 + 0.45 * np.cos(th * 24)
    a = engrave(np.clip((0.18 + 0.62 * ray) * step(1250, 380, d), 0, 1), th * 216 / (2 * np.pi), 0.0, 40)
    hor = 1255
    # The road runs to the foot of the sign.
    k = np.clip((y - hor) / (h - hor), 1e-3, 1)
    land = y > hor
    fld = engrave(np.clip(0.10 + 0.5 * k + 0.16 * fbm(h, w, 160, 42), 0, 0.8), np.log(k * 40 + 1) * 13, 0.10, 43)
    a = np.where(land, fld, a)
    half = 50 + 560 * k
    road = land & (np.abs(x - cx) < half)
    a = np.where(road, engrave(np.full_like(x, 0.16), (x - cx) / half * 13, 0.02, 44), a)
    edge = land & (np.abs(np.abs(x - cx) - half) < 4 + 13 * k)
    dash = land & (np.abs(x - cx) < 2 + 17 * k) & (np.sin(np.log(k * 14 + 0.6) * 9.5) > 0)
    a = np.where(edge | dash, 1, a)
    tri = lambda r: [(cx + r * np.sin(q), cy + 110 - r * np.cos(q)) for q in np.radians([0, 120, 240])]

    def rounded(r, rr):
        p, out = np.array(tri(r)), []
        for i in range(3):
            q, a0, b0 = p[i], p[i - 1], p[(i + 1) % 3]
            s, e = q + (a0 - q) * rr, q + (b0 - q) * rr
            u = np.linspace(0, 1, 24)[:, None]
            out.append((1 - u) ** 2 * s + 2 * u * (1 - u) * q + u ** 2 * e)
        return np.vstack(out)
    area(a, rounded(720, 0.09), 0)
    area(a, rounded(690, 0.09), 1)
    area(a, rounded(520, 0.07), 0)
    m = fill(h, w, rounded(500, 0.07))
    ex, ey, L, up, dn = cx, cy + 150, 268, 128, 108
    u = np.clip((x - ex) / L, -1, 1)
    lid_u, lid_d = ey - up * (1 - np.abs(u) ** 2.1), ey + dn * (1 - np.abs(u) ** 2.1)
    eye = (np.abs(x - ex) < L) & (y > lid_u) & (y < lid_d)
    skin = engrave(np.clip(0.30 + 0.28 * np.exp(-np.abs(y - lid_u) / 60) + 0.2 * noise(h, w, 200, 45), 0, 0.85),
                   np.where(y < ey, (y - lid_u), (y - lid_d)) / 15.0, 0.0, 46)
    white = engrave(np.clip(0.86 - 0.5 * np.exp(-(y - lid_u) / 26) - 0.3 * np.abs(u) ** 3, 0.1, 1), (x - ex) / 12.0 * 0 + (y - ey) / 11.0, 0.0, 47)
    inner = np.where(eye, white, skin)
    r = np.hypot(x - ex, y - ey - 2)
    ph = np.arctan2(y - ey, x - ex)
    iris = engrave(np.clip(0.42 + 0.35 * np.sin(r / 17) + 0.2 * np.cos(ph * 2 + 1), 0.1, 0.95), ph * 92 / (2 * np.pi), 0.0, 48)
    inner = np.where(eye & (r < 112), np.where(r < 104, iris, 0), inner)
    inner = np.where(eye & (r < 50), 0, inner)
    inner = np.where(np.hypot(x - ex + 27, y - ey + 34) < 17, np.where(eye, 1, inner), inner)
    a = a * (1 - m) + inner * m
    xs = np.linspace(ex - L, ex + L, 160); us = (xs - ex) / L
    for q, wd in ((ey - up * (1 - np.abs(us) ** 2.1), 14), (ey + dn * (1 - np.abs(us) ** 2.1), 8)):
        line(a, np.c_[xs, q], wd + 12, 0); line(a, np.c_[xs, q], wd, 1)
    line(a, np.c_[xs[14:-14], ey - 46 - up * (1 - np.abs(us[14:-14]) ** 2)], 9, 1)
    tint('signs', a, '#e2492f')


# ---------------------------------------------------------------- 5. a house and its hours
def home():
    h, w = 1700, 1640
    x, y = grid(h, w)
    a = np.zeros((h, w), f32)
    cx, cy = w / 2, 860
    d, th = np.hypot(x - cx, y - cy), np.arctan2(x - cx, -(y - cy))
    hours = np.array([.30, .26, .24, .24, .28, .42, .66, .84, .72, .55, .50, .54, .60, .55, .50, .54, .68, .86, 1.0, .98, .90, .76, .56, .40])
    for i, v in enumerate(hours):
        t = 2 * np.pi * i / 24
        n = np.array([np.sin(t), -np.cos(t)]); s = np.array([-n[1], n[0]]); o = np.array([cx, cy])
        r0, r1 = 545, 575 + 210 * v
        m = fill(h, w, [o + n * r0 - s * 30, o + n * r1 - s * 42, o + n * r1 + s * 42, o + n * r0 + s * 30])
        loc = (x - cx) * s[0] + (y - cy) * s[1]
        a = np.maximum(a, m * engrave(np.clip(0.62 - loc / 75, 0.12, 0.95), d / 11.0, 0.0, 50 + i))
        line(a, [o + n * r0 - s * 30, o + n * r1 - s * 42, o + n * r1 + s * 42, o + n * r0 + s * 30], 5, 1, True)
    for r, wd in ((520, 8), (500, 4)):
        line(a, arc(cx, cy, r, r, 0, 360, 400), wd, 1)
    disc = d < 498
    sky = engrave(np.clip(0.46 - (cy + 120 - y) / 1500 + 0.16 * fbm(h, w, 260, 81), 0.05, 0.6), y / 12.5, 0.12, 82)
    a = np.where(disc, sky, a)
    gy = cy + 210
    ground = disc & (y > gy + 16 * np.sin(x / 120))
    a = np.where(ground, engrave(np.clip(0.55 - (y - gy) / 520, 0.08, 1), (y - gy) / 13 + 1.4 * np.sin(x / 90), 0.1, 83), a)
    # Corners of the house: gable end on the left, long wall on the right.
    A, B, C = (cx - 285, gy + 40), (cx - 45, gy + 92), (cx + 300, gy + 26)
    Au, Bu, Cu = (A[0], A[1] - 215), (B[0], B[1] - 250), (C[0], C[1] - 200)
    G = ((A[0] + B[0]) / 2 - 4, Au[1] - 190)
    Gr = (C[0] - 92, Cu[1] - 168)
    def plane(pts, tone, ph, seed):
        nonlocal a
        m = fill(h, w, pts)
        a = a * (1 - m) + m * engrave(np.broadcast_to(np.asarray(tone, f32), a.shape), ph, 0.05, seed)
        line(a, pts, 9, 0, True); line(a, pts, 5, 1, True)
    sl = (C[1] - B[1]) / (C[0] - B[0]); sg = (B[1] - A[1]) / (B[0] - A[0])
    chim = [(cx + 118, G[1] + 40), (cx + 118, G[1] - 92), (cx + 186, G[1] - 104), (cx + 186, G[1] + 30)]
    plane(chim, 0.62, (y - x * sl) / 13, 84)
    plane([A, B, Bu, G, Au], 0.84, (y - x * sg) / 13, 85)
    plane([B, C, Cu, Bu], 0.40, (y - x * sl) / 12, 86)
    ov = 26
    plane([(Bu[0] - 14, Bu[1] + ov), (Cu[0] + 40, Cu[1] + ov), (Gr[0] + 34, Gr[1]), (G[0], G[1] - 8)], 0.66, (x + (y - G[1]) * -0.38) / 14, 87)
    line(a, [(G[0], G[1] - 8), (Au[0] - 28, Au[1] + 30)], 20, 0); line(a, [(G[0], G[1] - 8), (Au[0] - 28, Au[1] + 30)], 12, 1)
    line(a, [(G[0], G[1] - 8), (Bu[0] - 14, Bu[1] + ov)], 20, 0); line(a, [(G[0], G[1] - 8), (Bu[0] - 14, Bu[1] + ov)], 12, 1)

    def win(p, wd, ht, s_):
        q = [(p[0], p[1]), (p[0] + wd, p[1] + wd * s_), (p[0] + wd, p[1] + wd * s_ - ht), (p[0], p[1] - ht)]
        area(a, [(q[0][0] - 8, q[0][1] + 8), (q[1][0] + 8, q[1][1] + 8), (q[2][0] + 8, q[2][1] - 8), (q[3][0] - 8, q[3][1] - 8)], 0)
        area(a, q, 1)
        mx, my = (q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2
        line(a, [(mx, my), (mx, my - ht)], 6, 0); line(a, [((q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2), ((q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2)], 6, 0)
    win((A[0] + 82, A[1] - 90), 78, 100, sg); win((A[0] + 88, A[1] - 236), 62, 74, sg)
    for i in range(3):
        px = B[0] + 44 + i * 100
        win((px, B[1] + (px - B[0]) * sl - 78), 60, 96, sl)
    t = np.linspace(0, 1, 120)
    for k, wd in ((0, 9), (16, 5), (-15, 5), (30, 3)):
        sm = np.c_[cx + 152 + k * (0.3 + t) + 62 * t * np.sin(t * 7.5 + k * 0.02), G[1] - 104 - t * 255]
        line(a, sm, wd, 1)
    a *= ~((d > 498) & (d < 516))
    tint('home', a, CREAM)


# ---------------------------------------------------------------- type, then years of handling
FACE = "font-family:'Viaoda Libre'"
ITAL = "font-family:'Libre Caslon Condensed';font-style:italic"


def fit(text, x, y, w, h, style=FACE, extra=''):
    """Type stretched to fill a box, as sign painters and paperback designers did."""
    return f'<div class="f" data-b="{x},{y},{w},{h}" style="{style};{extra}">{html.escape(text)}</div>'


def pic(n, x, y, w):
    return f'<img src="{n}.png" style="left:{x}px;top:{y}px;width:{w}px">'


def small(text, x, y, size=30, extra=''):
    return f'<div class="s" style="left:{x}px;top:{y}px;font-size:{size}px;{ITAL};{extra}">{html.escape(text)}</div>'


COVERS = {
    'weather-hazards': (BLACK, '#9cc3cf', pic('weather', 40, 40, 820) + '<i style="left:40px;top:40px;width:820px;height:920px"></i>'
                        + fit('WEATHER', 40, 985, 820, 150) + fit('HAZARDS', 40, 1152, 820, 118, FACE, '-webkit-text-stroke:2.5px #9cc3cf;color:transparent')
                        + small('Akash Kishore', 42, 1288) + small('Fort Dodge, Iowa', 0, 1288, 30, 'left:auto;right:42px')),
    'qubit-tracking': ('#d9b3df', '#2a1230', fit('QUBIT', 42, 42, 816, 236) + pic('qubit', 25, 262, 850)
                       + fit('Tracking', 230, 1092, 440, 150, ITAL) + small('Akash Kishore', 42, 1280) + small('A simulation study', 0, 1280, 30, 'left:auto;right:42px')),
    'q-quest': ('#cf9a32', '#1c130c', '<i style="left:34px;top:34px;width:832px;height:1282px"></i><i style="left:46px;top:46px;width:808px;height:1258px;border-width:2px"></i>'
                + small('Akash Kishore', 0, 72, 42, 'left:0;right:0;text-align:center') + pic('quest', 56, 150, 788)
                + fit('Q-QUEST', 78, 945, 744, 262) + small('Quantum circuits in the browser', 0, 1244, 34, 'left:auto;right:78px')),
    'traffic-signs': (BLACK, '#e2492f', fit('TRAFFIC', 40, 44, 820, 190) + pic('signs', 40, 262, 820) + '<i style="left:40px;top:262px;width:820px;height:880px"></i>'
                      + fit('SIGNS', 40, 1166, 480, 132) + small('Akash Kishore', 0, 1184, 34, 'left:auto;right:42px') + small('43 kinds, 8 numbers', 0, 1234, 34, 'left:auto;right:42px')),
    'home-energy': ('#22392f', CREAM, pic('home', 32, 40, 836) + fit('HOME', 42, 938, 392, 176) + fit('ENERGY', 42, 1128, 816, 158)
                    + small('Akash Kishore', 0, 1000, 36, 'left:auto;right:44px') + small('Twenty-four hours of power', 0, 1050, 36, 'left:auto;right:44px')),
}
PAGE = """<!doctype html><meta charset=utf8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Viaoda+Libre&family=Libre+Caslon+Condensed:ital@1&display=block">
<style>*{margin:0;box-sizing:border-box}body{width:900px;height:1350px;background:%s;color:%s;position:relative;overflow:hidden}
img,i,.f,.s{position:absolute;display:block}i{border:3px solid}.f{font-size:200px;line-height:1;white-space:nowrap;transform-origin:0 0;left:0;top:0}.s{white-space:nowrap;line-height:1.1}</style>%s
<script>document.fonts.load("200px 'Viaoda Libre'").then(()=>document.fonts.load("italic 200px 'Libre Caslon Condensed'")).then(()=>{const c=document.createElement('canvas').getContext('2d');
for(const e of document.querySelectorAll('.f')){const[x,y,w,h]=e.dataset.b.split(',').map(Number),s=getComputedStyle(e);c.font=`${s.fontStyle} 200px ${s.fontFamily}`;
const m=c.measureText(e.textContent),f=c.measureText('H'),W=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,H=f.actualBoundingBoxAscent;
const line=(200-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent))/2+m.fontBoundingBoxAscent,sx=w/W,sy=h/H;
e.style.transform=`translate(${x+m.actualBoundingBoxLeft*sx}px,${y-(line-H)*sy}px) scale(${sx},${sy})`}})</script>"""


def age(slug, seed):
    """Fades the ink, scuffs the corners and creases the board."""
    im = np.asarray(Image.open(f'{TMP}/{slug}-flat.png').convert('RGB'), f32) / 255
    h, w = im.shape[:2]
    x, y = grid(h, w)
    base = im[4, 4].copy()
    fade = np.clip(0.90 + 0.10 * fbm(h, w, 220, seed), 0.7, 1) * np.clip(1 - 0.35 * step(0.9, 2.0, noise(h, w, 4, seed + 1)), 0.5, 1)
    im = base + (im - base) * fade[..., None]
    im *= (1 + 0.10 * fbm(h, w, 330, seed + 2) + 0.05 * (paper(h, w, seed) - 0.5) * 2)[..., None]
    board = np.array((0.87, 0.81, 0.71), f32) * (0.92 + 0.12 * paper(h, w, seed + 9))[..., None]
    e = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y))
    corner = np.minimum.reduce([np.hypot(x - a, y - b) for a in (0, w) for b in (0, h)])
    rub = 2.6 * np.clip(0.4 + 1.5 * fbm(h, w, 130, seed + 3), 0, 4) + 24 * np.exp(-corner / 40) + 2.4 * noise(h, w, 7, seed + 4) - 1
    worn = step(2.5, -2.5, e - rub)
    scuff = step(1.75, 2.3, fbm(h, w, 90, seed + 5, 6, 0.75)) * step(-0.2, 1.0, noise(h, w, 5, seed + 6)) * 0.55
    r = np.random.default_rng(seed)
    cr = np.zeros((h, w), np.uint8)
    for _ in range(4):
        a, b = r.uniform(0, w), r.choice([0, h])
        q = np.c_[np.linspace(a, a + r.normal(0, 260), 30), np.linspace(b, b + np.sign(h / 2 - b) * r.uniform(160, 620), 30)] + r.normal(0, 2.4, (30, 2))
        cv2.polylines(cr, [np.round(q * 8).astype(np.int32)], False, 255, 1, cv2.LINE_AA, 3)
    for _ in range(26):
        p = r.uniform((0, 0), (w, h)); t = r.normal(0.3, 0.5); l = r.uniform(20, 170)
        cv2.line(cr, tuple(int(v) for v in p), (int(p[0] + l * np.cos(t)), int(p[1] + l * np.sin(t))), int(r.uniform(50, 130)), 1, cv2.LINE_AA)
    crease = cr.astype(f32) / 255 * step(-0.8, 0.6, noise(h, w, 9, seed + 7)) * 0.6
    k = np.clip(np.max([worn * 0.92, scuff, crease], 0), 0, 1)[..., None]
    im = im * (1 - k) + board * k
    im *= (1 - 0.22 * np.exp(-e / 26) * (1 - worn))[..., None]
    q = np.maximum(np.abs(x - w / 2) - (w / 2 - 15), 0), np.maximum(np.abs(y - h / 2) - (h / 2 - 15), 0)
    alpha = step(15.5, 13.5, np.hypot(*q) + 1.4 * noise(h, w, 11, seed + 8) * (e < 20))
    save(f'{OUT}/{slug}.webp', im, alpha, q=80)


def cover(i, slug):
    bg, ink, body = COVERS[slug]
    open(f'{TMP}/{slug}.html', 'w', encoding='utf8').write(PAGE % (bg, ink, body))
    subprocess.run([EDGE, '--headless=new', f'--user-data-dir={TMP}/prof-{slug}', '--hide-scrollbars', '--window-size=900,1350', '--virtual-time-budget=9000',
                    f'--screenshot={TMP}/{slug}-flat.png', f'file:///{TMP}/{slug}.html'], capture_output=True, timeout=60)
    age(slug, 300 + i * 20)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    weather()
    with ThreadPoolExecutor(5) as ex:
        for f in [ex.submit(fn) for fn in (qubit, quest, signs, home)]:
            f.result()
        for f in [ex.submit(cover, i, s) for i, s in enumerate(COVERS)]:
            f.result()
    sheet = Image.new('RGB', (1600, 500), (18, 13, 20))
    for i, s in enumerate(COVERS):
        t = Image.open(f'{OUT}/{s}.webp').resize((300, 450), Image.LANCZOS)
        sheet.paste(t, (15 + i * 315, 25), t)
    sheet.save(f'{TMP}/sheet.png')
