'use client';
import { useEffect, useRef } from 'react';
import { calm } from '../ui/travel';

type V = [number, number, number];
type Ring = { r: number; w: number; off?: number; flat?: boolean; turn: (a: number) => (v: V) => V; ticks?: number; still?: boolean };

const rx = (a: number) => (v: V): V => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const ry = (a: number) => (v: V): V => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const rz = (a: number) => (v: V): V => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
const chain = (...f: ((v: V) => V)[]) => (v: V) => f.reduce((x, g) => g(x), v);
const LEAN = 0.41;

const rad = (d: number) => (d * Math.PI) / 180;
const lat = (d: number, w: number): Ring => ({ r: 0.86 * Math.cos(rad(d)), off: 0.86 * Math.sin(rad(d)), w, turn: (a) => chain(ry(a), rz(LEAN)) });
const RINGS: Ring[] = [
  { r: 1.12, w: 0.075, flat: true, turn: () => (v) => v, ticks: 72, still: true },                 // horizon
  { r: 1.0, w: 0.04, flat: true, turn: () => chain(rx(Math.PI / 2), ry(0.32)), ticks: 72, still: true }, // meridian
  { ...lat(0, 0.045), ticks: 48 }, lat(23.5, 0.02), lat(-23.5, 0.02), lat(66, 0.018), lat(-66, 0.018),
  { r: 0.86, w: 0.024, turn: (a) => chain(rx(Math.PI / 2), ry(a), rz(LEAN)) },
  { r: 0.86, w: 0.024, turn: (a) => chain(rx(Math.PI / 2), ry(a + Math.PI / 2), rz(LEAN)) },
  { r: 0.89, w: 0.085, turn: (a) => chain(rx(0.41), ry(a), rz(LEAN)), ticks: 60 },                 // the zodiac's band
];

/** Brass, from shadow to shine. */
function brass(t: number) {
  const s = [[34, 22, 20], [112, 76, 36], [196, 150, 78], [250, 228, 172]], x = Math.min(0.999, Math.max(0, t)) * 3, i = Math.floor(x), f = x - i;
  return `rgb(${s[i].map((v, j) => Math.round(v + (s[i + 1][j] - v) * f)).join()})`;
}
const TONES = Array.from({ length: 97 }, (_, i) => brass(i / 96));
const tone = (t: number) => TONES[t <= 0 ? 0 : t >= 1 ? 96 : Math.round(t * 96)];
/** The most points any ring is made of, three numbers each. */
const lo = new Float32Array(300), hi = new Float32Array(300), mark = new Float32Array(6);

/**
 * An armillary sphere: the brass model astronomers used for the heavens. It is also how physicists draw a qubit,
 * a sphere with a pointer for its state, so here the pointer is at the centre. It turns as you scroll.
 */
export function Armillary({ motion }: { motion: { current: { progress: number; at: number } } }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, c = canvas.getContext('2d')!;
    const still = calm(), touch = matchMedia('(pointer: coarse)').matches;
    // How finely the rings are cut and how sharp the picture is. Both step down on a small or slow screen.
    let N = 72, sharp = 2, cost = 0, drawn = 0;
    let S = 0, id = 0, view = false, last = 0, t = 0, turn = 0.6, tilt = 0.3, tx = 0, ty = 0, mx = 0, my = 0;
    const size = () => { S = canvas.clientWidth; N = sharp < 2 ? 40 : S < 460 ? 48 : 72; const d = Math.min(devicePixelRatio, sharp); canvas.width = S * d; canvas.height = canvas.clientHeight * d; c.setTransform(d, 0, 0, d, 0, 0); };

    const paint = () => {
      const H = canvas.clientHeight, R = S * 0.385, cx = S / 2, cy = H * 0.415;
      const cam = chain(ry(mx * 0.16), rx(-tilt - my * 0.08));
      const put = (v: V): V => { const q = cam(v), k = 5.2 / (5.2 - q[2]); return [cx + q[0] * R * k, cy + q[1] * R * k, q[2]]; };
      c.clearRect(0, 0, S, H);
      c.lineJoin = 'round';
      const parts: { z: number; run: () => void }[] = [];

      // The stand, turned on a lathe.
      const foot = put([0, 1.0, 0]), prof: [number, number][] = [[.05, 0], [.055, .05], [.11, .075], [.11, .11], [.05, .135], [.038, .25], [.075, .30], [.095, .36], [.06, .42], [.045, .48], [.13, .53], [.24, .57], [.31, .60], [.31, .64], [.35, .66], [.35, .70]];
      const stand = () => {
        const g = c.createLinearGradient(cx - R * 0.33, 0, cx + R * 0.33, 0);
        [[0, .12], [.24, .5], [.36, .86], [.5, .5], [.8, .14], [1, .26]].forEach(([p, v]) => g.addColorStop(p, brass(v)));
        c.beginPath();
        prof.forEach(([w, y], i) => c[i ? 'lineTo' : 'moveTo'](cx - w * R, foot[1] + y * R));
        // The foot is round, so its front edge curves down on the way across.
        const [w0, y0] = prof[prof.length - 1];
        c.ellipse(cx, foot[1] + y0 * R, w0 * R, w0 * R * 0.13, 0, Math.PI, 0, true);
        [...prof].reverse().forEach(([w, y]) => c.lineTo(cx + w * R, foot[1] + y * R));
        c.closePath(); c.fillStyle = g; c.fill();
        c.strokeStyle = 'rgba(20,12,14,.55)'; c.lineWidth = 1;
        prof.slice(0, -1).forEach(([w, y]) => { c.beginPath(); c.ellipse(cx, foot[1] + y * R, w * R, w * R * 0.13, 0, 0, Math.PI); c.stroke(); });
        // Two arms hold up the horizon.
        for (const s of [-1, 1]) {
          const e = put([s * 1.1, 0.07, 0]);
          for (const [w, v] of [[R * 0.05, .16], [R * 0.026, .62]]) {
            c.beginPath(); c.moveTo(cx + s * R * 0.05, foot[1] + R * 0.1);
            c.bezierCurveTo(cx + s * R * 0.62, foot[1] + R * 0.1, e[0] + s * R * 0.03, e[1] + R * 0.62, e[0], e[1]);
            c.strokeStyle = brass(v); c.lineWidth = w; c.lineCap = 'butt'; c.stroke();
          }
        }
      };
      parts.push({ z: -0.02, run: stand });

      for (const ring of RINGS) {
        // Where the ring's own three directions point on screen. Every point on it follows from these.
        const f = ring.turn(turn), X = cam(f([1, 0, 0])), Y = cam(f([0, 1, 0])), Z = cam(f([0, 0, 1])), { r, w, off = 0, flat, ticks } = ring;
        const spot = (to: Float32Array, i: number, a: number, e: number) => {
          const rr = flat ? r + e * w : r, u = Math.cos(a) * rr, h = flat ? 0 : off + e * w, d = Math.sin(a) * rr;
          const z = X[2] * u + Y[2] * h + Z[2] * d, k = (5.2 / (5.2 - z)) * R;
          to[i] = cx + (X[0] * u + Y[0] * h + Z[0] * d) * k; to[i + 1] = cy + (X[1] * u + Y[1] * h + Z[1] * d) * k; to[i + 2] = z;
        };
        for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2; spot(lo, i * 3, a, -1); spot(hi, i * 3, a, 1); }
        for (let i = 0; i < N; i++) {
          const j = i * 3, m = ((i + 0.5) / N) * Math.PI * 2, u = Math.cos(m), d = Math.sin(m);
          const ax = lo[j], ay = lo[j + 1], bx = lo[j + 3], by = lo[j + 4], ex = hi[j + 3], ey = hi[j + 4], dx = hi[j], dy = hi[j + 1];
          const n0 = flat ? Y[0] : X[0] * u + Z[0] * d, n1 = flat ? Y[1] : X[1] * u + Z[1] * d, n2 = flat ? Y[2] : X[2] * u + Z[2] * d, out = n2 > 0 ? 1 : -1;
          const lit = (n0 * -0.45 + n1 * -0.62 + n2 * 0.62) * out, z = (lo[j + 2] + lo[j + 5] + hi[j + 5] + hi[j + 2]) / 4;
          const v = 0.12 + 0.62 * Math.max(0, lit) ** 1.6 * (out > 0 || flat ? 1 : 0.5) + 0.12 * z + 0.05 * Math.sin((i / N) * Math.PI * 18);
          parts.push({
            z, run: () => {
              c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(ex, ey); c.lineTo(dx, dy); c.closePath();
              c.fillStyle = c.strokeStyle = tone(v); c.lineWidth = 0.7; c.fill(); c.stroke();
              c.strokeStyle = tone(v + 0.34); c.lineWidth = 0.9;
              c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.moveTo(dx, dy); c.lineTo(ex, ey); c.stroke();
              if (!ticks) return;
              c.strokeStyle = v > 0.5 ? 'rgba(30,18,14,.75)' : 'rgba(250,226,170,.5)';
              c.beginPath();
              for (let q = Math.ceil((i / N) * ticks); q < ((i + 1) / N) * ticks; q++) {
                const t = (q / ticks) * Math.PI * 2;
                spot(mark, 0, t, 1); spot(mark, 3, t, q % 6 ? 0.25 : -0.8);
                c.moveTo(mark[0], mark[1]); c.lineTo(mark[3], mark[4]);
              }
              c.stroke();
            },
          });
        }
      }

      const rod = (p: V, q: V, w: number, colour: (t: number) => string, head = 0) => {
        for (let i = 0; i < 12; i++) {
          const g = (k: number): V => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
          const A = put(g(i / 12)), B = put(g((i + 1) / 12));
          parts.push({ z: (A[2] + B[2]) / 2, run: () => { for (const [k, v] of [[1, 0.1], [0.5, 0.85]]) { c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.strokeStyle = colour(v); c.lineWidth = w * k; c.lineCap = k === 1 ? 'butt' : 'round'; c.stroke(); } } });
        }
        if (head) {
          const e = put(q), s = put([p[0] + (q[0] - p[0]) * 0.8, p[1] + (q[1] - p[1]) * 0.8, p[2] + (q[2] - p[2]) * 0.8]), a = Math.atan2(e[1] - s[1], e[0] - s[0]);
          parts.push({ z: e[2] + 0.02, run: () => { c.beginPath(); c.moveTo(e[0] + Math.cos(a) * head, e[1] + Math.sin(a) * head); for (const k of [2.5, -2.5]) c.lineTo(e[0] + Math.cos(a + k) * head * 0.8, e[1] + Math.sin(a + k) * head * 0.8); c.closePath(); c.fillStyle = colour(0.8); c.fill(); } });
        }
      };
      const ax = rz(LEAN);
      rod(ax([0, 0.16, 0]), ax([0, 1.16, 0]), R * 0.026, brass);
      rod(ax([0, -0.16, 0]), ax([0, -1.2, 0]), R * 0.026, brass, R * 0.075);
      const orchid = (v: number) => `rgb(${[90, 40, 104].map((x, i) => Math.round(x + ([240, 205, 246][i] - x) * v)).join()})`;
      const st = chain(ry(t * 0.7 + turn * 1.6), rz(LEAN))([Math.sin(0.95) * 0.74, -Math.cos(0.95) * 0.74, 0]);
      rod([st[0] * 0.26, st[1] * 0.26, st[2] * 0.26], st, R * 0.03, orchid, R * 0.06);
      // The ball at the centre, engraved with its own lines of latitude.
      parts.push({
        z: 0.0, run: () => {
          const o = put([0, 0, 0]), r = R * 0.17, g = c.createRadialGradient(o[0] - r * 0.4, o[1] - r * 0.45, r * 0.05, o[0], o[1], r);
          g.addColorStop(0, '#fbeefc'); g.addColorStop(0.35, '#d5a9de'); g.addColorStop(0.8, '#5a2c66'); g.addColorStop(1, '#2a1230');
          c.beginPath(); c.arc(o[0], o[1], r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
          c.save(); c.clip(); c.translate(o[0], o[1]); c.rotate(LEAN); c.strokeStyle = 'rgba(30,10,36,.5)'; c.lineWidth = 0.8;
          for (let i = -8; i <= 8; i++) { const y = Math.sin((i / 9) * 1.5) * r; c.beginPath(); c.ellipse(0, y, Math.sqrt(Math.max(0, r * r - y * y)), Math.sqrt(Math.max(0, r * r - y * y)) * 0.28, 0, 0, Math.PI); c.stroke(); }
          c.restore();
        },
      });
      parts.sort((a, b) => a.z - b.z).forEach((p) => p.run());
    };

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      if (!view) { last = now; return; }
      const { progress, at } = motion.current, goal = 0.6 + (progress * 1.3 + at) * Math.PI + t * 0.05;
      // Sixty pictures a second at most, and thirty on a phone while it is only drifting, to spare the battery.
      if (last && now - last < (touch && Math.abs(goal - turn) < 0.03 ? 28 : 10)) return;
      const dt = Math.min((now - (last || now)) / 1000, 0.1), e = 1 - Math.exp(-dt * 4);
      last = now; t += dt;
      // It follows the scroll, and whirls half a turn more each time the frame changes.
      turn += (goal - turn) * e; tilt += (0.24 + progress * 0.22 - tilt) * e;
      mx += (tx - mx) * e; my += (ty - my) * e;
      const began = performance.now();
      paint();
      // The first second is always slow, so it does not count.
      if (++drawn > 60) cost += (performance.now() - began - cost) * 0.08;
      if (cost > 8 && sharp === 2) { sharp = 1.4; cost = 0; size(); }
    };
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; } };
    const observer = new ResizeObserver(() => { size(); paint(); }), sight = new IntersectionObserver(([e]) => { view = e.isIntersecting; });
    size(); paint();
    observer.observe(canvas); sight.observe(canvas);
    if (!still) { addEventListener('pointermove', move, { passive: true }); id = requestAnimationFrame(frame); }
    return () => { cancelAnimationFrame(id); observer.disconnect(); sight.disconnect(); removeEventListener('pointermove', move); };
  }, [motion]);
  return <canvas ref={ref} className="armillary" role="img" aria-label="A brass armillary sphere with a qubit at its centre" />;
}
