'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { live } from '@/lib/store';

const SHORTEST = 3000;

/**
 * The loading screen: a tall counter over a painted night sky. Behind it, pen lines sketch the home page.
 * At 100 the numbers dissolve and the paint runs in.
 */
export function Intro({ onOpen }: { onOpen: () => void }) {
  const digits = useRef<HTMLSpanElement>(null), root = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'play' | 'open' | 'gone'>('play');
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    try { sessionStorage.setItem('intro', '1'); } catch {}
    live.count = 1;
    live.open = true;
    setPhase('open');
    // Skipped before the artwork arrived: start from bare paper, so the dark sky never comes up behind the words.
    if (!live.sketch) live.dark = false;
    // The words are dark ink, so they wait until the light paint has covered the night behind them.
    // If the paint ever stops moving, they come up anyway.
    let paint = -1, moved = 0;
    const words = () => {
      const now = performance.now();
      if (live.paint !== paint) { paint = live.paint; moved = now; }
      if (live.sketch && paint < 0.5 && now - moved < 3000) setTimeout(words, 40);
      else onOpen();
    };
    setTimeout(words, 650);
    setTimeout(() => setPhase('gone'), 1500);
  }, [onOpen]);

  useEffect(() => {
    const painting = !!document.querySelector('[data-painting]');
    if (document.documentElement.classList.contains('no-intro')) {
      done.current = true;
      live.count = 1;
      live.open = true;
      setPhase('gone');
      return onOpen();
    }
    live.dark = true;
    // Counted from when the loading screen came up, which on a slow phone is well before this code runs.
    const now = performance.now(), start = Math.min(now, performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? now);
    let id = 0, shown = 0, fonts = false, last = now;
    document.fonts.ready.then(() => { fonts = true; });
    const tick = (now: number) => {
      if (done.current) return;
      const age = now - start, dt = Math.min((now - last) / 1000, 0.3);
      last = now;
      // Follows the real loading of the artwork, but never runs too fast to read.
      const real = !fonts ? 0.2 : painting ? live.loaded : 1;
      const goal = age > 12000 ? 1 : Math.min(age / SHORTEST, 0.15 + real * 0.85);
      shown = Math.min(goal, shown + dt * 0.8);
      live.count = shown;
      if (live.sketch) root.current?.classList.add('clear');
      if (digits.current) digits.current.textContent = String(Math.floor(shown * 100)).padStart(3, '0');
      if (shown >= 1) return void setTimeout(finish, 350);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && finish();
    addEventListener('keydown', key);
    return () => { cancelAnimationFrame(id); removeEventListener('keydown', key); };
  }, [finish, onOpen]);

  if (phase === 'gone') return null;
  return (
    <div ref={root} className={`intro ${phase}`}>
      <div className="intro-sky" />
      <p className="count" role="status" aria-label="Loading">
        <span ref={digits} aria-hidden="true">000</span>
        <small>Akash Kishore<br />Portfolio, 2026</small>
      </p>
      <button className="skip" onClick={finish}>Skip</button>
    </div>
  );
}
