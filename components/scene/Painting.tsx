'use client';
import { useEffect, useRef } from 'react';
import { fetchLayer, isSmall, LAYERS } from '@/lib/art';
import { live } from '@/lib/store';
import { moonInks } from '@/lib/inks';
import { calm } from '../ui/travel';
import { fragment, vertex } from './shader';

const camel = (s: string) => s.replace(/-(.)/, (_, c) => c.toUpperCase());
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const TILT = -0.245, ORBIT = 1.845, FLAT = 0.495;

/**
 * The watercolour on the first screen. Thirteen painted layers, put together on the graphics card so the ink can be
 * drawn, the paint can spread and the hills can slide past each other. Without WebGL a flat picture stands in.
 */
export function Painting() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!, hero = canvas.parentElement!;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    const flat = () => { hero.classList.add('flat'); live.loaded = 1; };
    if (!gl) return flat();
    let off = false, id = 0;
    const touch = matchMedia('(pointer: coarse)').matches, small = isSmall();

    const program = gl.createProgram()!;
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s)));
      return flat();
    }
    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    const at = (n: string) => gl.getUniformLocation(program, n);
    const U = Object.fromEntries(['uSize', 'uMouse', 'uArt', 'uDpr', 'uT', 'uDraw', 'uPaint', 'uDark', 'uScroll', 'uS', 'uPlanet', 'uQuiet', 'uMoon', 'uInk', 'uShow', 'uLast'].map((n) => [n, at(n)]));
    gl.uniform3fv(U.uInk, moonInks.flatMap(rgb));

    live.loaded = 0;
    const load = (name: string, i: number) => fetchLayer(name)
      .then((r) => { if (!r.ok) throw new Error(name); return r.blob(); })
      .then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then((img) => {
        if (off) return;
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        const tile = name === 'cloud' || name === 'grain' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, tile);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, tile);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.uniform1i(at(camel(name)), i);
        img.close();
        live.loaded += 0.98 / LAYERS.length;
      });

    let W = 0, H = 0, dpr = 1, quality = Math.min(devicePixelRatio, small ? 1.5 : 1.75), quiet = [0, 0, 0, 0], view = true;
    const size = () => {
      W = hero.clientWidth; H = hero.clientHeight; dpr = quality;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uSize, W, H);
      gl.uniform1f(U.uDpr, dpr);
      // Where the words are, down to the end of the last line and without the empty space under it.
      const words = hero.querySelector('[data-quiet]'), box = hero.getBoundingClientRect();
      const a = words?.getBoundingClientRect(), z = words?.lastElementChild?.getBoundingClientRect();
      quiet = a && z ? [a.left - box.left, a.top - box.top, a.right - box.left, z.bottom - box.top] : [-999, -999, -998, -998];
      gl.uniform4fv(U.uQuiet, quiet);
      // The row of buttons at the end, which is narrower than the text: top, left, bottom, right.
      const button = words?.lastElementChild?.lastElementChild?.getBoundingClientRect();
      gl.uniform4f(U.uLast, z ? z.top - box.top - 24 : -999, quiet[0], quiet[3], button ? button.right - box.left : -998);
    };
    // Phones may take the graphics memory back. The flat picture stands in then.
    const lost = (e: Event) => { e.preventDefault(); off = true; cancelAnimationFrame(id); canvas.classList.remove('on'); live.paint = 1; flat(); };
    canvas.addEventListener('webglcontextlost', lost);
    const observer = new ResizeObserver(size);
    const sight = new IntersectionObserver(([e]) => { view = e.isIntersecting; });

    let tx = 0, ty = 0, mx = 0, my = 0, paint = 0, pen = 0, time = 0, last = 0, beat = 0, seen = -1, slow = 0;
    const still = calm();
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; } };
    const moon = new Float32Array(20), show = new Float32Array(5);

    const frame = (now: number) => {
      id = requestAnimationFrame(frame);
      if (!view && paint >= 1) { last = beat = now; return; }
      const gap = (now - (beat || now)) / 1000;
      beat = now;
      // Sixty pictures a second at most, and thirty on a phone once the paint is dry and nothing scrolls.
      if (last && now - last < (touch && paint >= 1 && scrollY === seen ? 28 : 10)) return;
      seen = scrollY;
      const raw = Math.min((now - (last || now)) / 1000, 0.25), dt = Math.min(raw, 0.1);
      last = now;
      time += still ? 0 : dt;
      // If the machine struggles, paint fewer pixels instead of dropping frames.
      slow = gap > 0.03 && gap < 0.2 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && quality > 0.8) { quality = Math.max(0.8, quality * 0.78); slow = 0; size(); }
      if (still) { paint = 1; pen = 1; } else {
        pen = Math.max(pen, live.dark ? live.count : Math.min(1, pen + dt / 1.9));
        if (live.open) paint = Math.min(1, paint + raw / 2.9);
      }
      live.paint = paint;
      const ease = 1 - Math.exp(-dt * 3.2);
      mx += (tx - mx) * ease; my += (ty - my) * ease;

      const tall = W / H < 0.95, s = tall ? Math.max(W / 600, H / 1900) : Math.max(W / 1600, H / 1000) * 1.05;
      const x0 = tall ? W * 0.54 - 1060 * s : (W - 1600 * s) / 2, p = Math.min(1, Math.max(0, scrollY / H));
      const R = tall ? W * 0.255 : Math.min(W * 0.158, H * 0.268), cx = tall ? W * 0.6 : W * 0.735, cy = (tall ? H - 372 * s : H * 0.40) + p * H * 0.30;
      gl.uniform1f(U.uT, time); gl.uniform1f(U.uS, s); gl.uniform1f(U.uScroll, p);
      gl.uniform1f(U.uDraw, pen); gl.uniform1f(U.uPaint, 1 - (1 - paint) ** 1.7); gl.uniform1f(U.uDark, live.dark ? 1 : 0);
      gl.uniform2f(U.uMouse, mx, my); gl.uniform2f(U.uArt, x0, H);
      const px = cx - mx * 7, py = cy - my * 5;
      gl.uniform3f(U.uPlanet, px, py, R);
      for (let i = 0; i < 5; i++) {
        const a = time * 0.09 + (i * Math.PI * 2) / 5 + 0.5, u = Math.cos(a) * R * ORBIT, v = Math.sin(a) * R * FLAT;
        moon.set([px + u * Math.cos(TILT) - v * Math.sin(TILT), py + u * Math.sin(TILT) + v * Math.cos(TILT), R * (0.062 + 0.012 * Math.sin(a) + (i % 3) * 0.012), Math.sin(a)], i * 4);
        // A moon fades out before it reaches the words.
        const [x, y, r] = moon.subarray(i * 4, i * 4 + 3), gap = Math.hypot(Math.max(quiet[0] - x, x - quiet[2], 0), Math.max(quiet[1] - y, y - quiet[3], 0)) - r;
        show[i] = Math.min(1, Math.max(0, (gap - 16) / 70));
      }
      gl.uniform4fv(U.uMoon, moon); gl.uniform1fv(U.uShow, show);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    Promise.all(LAYERS.map(load)).then(() => {
      if (off) return;
      observer.observe(hero); sight.observe(hero); size();
      addEventListener('pointermove', move, { passive: true });
      canvas.classList.add('on');
      live.loaded = 1;
      live.sketch = true;
      id = requestAnimationFrame(frame);
    }).catch(() => { if (!off) flat(); });

    return () => {
      off = true;
      canvas.removeEventListener('webglcontextlost', lost);
      cancelAnimationFrame(id);
      observer.disconnect(); sight.disconnect();
      removeEventListener('pointermove', move);
      live.dark = live.sketch = false;
      if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return <canvas ref={ref} className="painting" data-painting="" aria-hidden="true" />;
}
