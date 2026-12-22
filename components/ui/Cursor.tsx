'use client';
import { useEffect, useRef } from 'react';

/** A fine ring that follows the pointer, like the eyepiece of a telescope, and widens over anything you can use. */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current!;
    let mx = -200, my = -200, x = mx, y = my, s = 1, want = 1, id = 0, last = performance.now();
    const move = (e: PointerEvent) => {
      if (x < -100) { x = e.clientX; y = e.clientY; }
      mx = e.clientX; my = e.clientY;
      want = (e.target as Element | null)?.closest?.('a, button, [data-grab]') ? 1.9 : 1;
      el.classList.add('live');
    };
    const out = () => el.classList.remove('live');
    const frame = (now: number) => {
      const k = 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 14);
      last = now;
      x += (mx - x) * k; y += (my - y) * k; s += (want - s) * k;
      el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      id = requestAnimationFrame(frame);
    };
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', out);
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', out);
    };
  }, []);
  return <div ref={root} className="cursor" aria-hidden="true" />;
}
