'use client';
import Image from 'next/image';
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { areas, projects, type Area } from '@/lib/content';
import { inkOf } from '@/lib/inks';
import { live } from '@/lib/store';
import { GoLink } from '../ui/GoLink';
import { travel } from '../ui/travel';

const wrap = (n: number, size: number) => ((n % size) + size) % size;

/** Five worn covers on a turning rack. The one in front tells you about itself; the rest wait in the dark. */
export function Projects() {
  const [area, setArea] = useState<Area | null>(null);
  const [at, setAt] = useState(0);
  const [covers, setCovers] = useState(false);
  const rack = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, on: false, moved: false });
  const shown = projects.filter((p) => !area || p.areas.includes(area)), n = shown.length, now = wrap(at, n), front = shown[now];

  // Coming back from a project lands on its cover.
  useLayoutEffect(() => {
    const i = projects.findIndex((p) => `#${p.slug}` === location.hash);
    if (i >= 0) setAt(i);
  }, []);

  // On a first visit the covers wait for the first screen's artwork, so they do not slow it down.
  useLayoutEffect(() => {
    const go = () => live.open || live.loaded >= 1 || document.documentElement.classList.contains('no-intro');
    if (go()) return setCovers(true);
    const id = setInterval(() => { if (go()) { clearInterval(id); setCovers(true); } }, 100);
    return () => clearInterval(id);
  }, []);

  const turn = useCallback((by: number) => setAt((v) => v + by), []);
  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, on: true, moved: false }; };
  const move = (e: PointerEvent) => {
    if (!drag.current.on) return;
    const d = (e.clientX - drag.current.x) / (rack.current!.clientWidth * 0.3);
    if (Math.abs(d) > 0.04) { drag.current.moved = true; rack.current!.classList.add('held'); }
    rack.current!.style.setProperty('--drag', String(Math.max(-1.2, Math.min(1.2, d))));
  };
  const up = (e: PointerEvent) => {
    if (!drag.current.on) return;
    drag.current.on = false;
    const d = (e.clientX - drag.current.x) / (rack.current!.clientWidth * 0.3);
    rack.current!.classList.remove('held');
    rack.current!.style.setProperty('--drag', '0');
    if (Math.abs(d) > 0.22 && n > 1) turn(d > 0 ? -1 : 1);
  };

  return (
    <div className="shelf" style={inkOf(front.slug)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); }}>
      <div className="filter" role="group" aria-label="Filter projects" data-draw="">
        {[null, ...areas].map((a) => (
          <button key={a ?? 'all'} aria-pressed={a === area} onClick={() => { setArea(a); setAt(0); }}>{a ?? 'All projects'}</button>
        ))}
      </div>

      <div ref={rack} className="rack" data-grab="" data-draw="" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}>
        {shown.map((p, i) => {
          let o = i - now;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          const a = Math.abs(o);
          return (
            <button key={p.slug} className={`cover ${o === 0 ? 'front' : ''}`} aria-label={o === 0 ? `Read more about ${p.short}` : `Show ${p.short}`} tabIndex={a > 1 ? -1 : 0}
              style={{ '--o': o, '--a': a, zIndex: 10 - Math.round(a * 2), visibility: a > 2 ? 'hidden' : 'visible' } as CSSProperties}
              onClick={() => { if (drag.current.moved) { drag.current.moved = false; return; } if (o) turn(o); else travel(`/work/${p.slug}`); }}>
              {covers && <Image src={`/covers/${p.slug}.webp`} alt="" width={900} height={1350} sizes="(max-width: 760px) 62vw, 24rem" draggable={false} loading="eager" fetchPriority="low" />}
            </button>
          );
        })}
      </div>

      <div className="label">
        <button className="arrow" onClick={() => turn(-1)} aria-label="Previous project" disabled={n < 2}><svg viewBox="0 0 48 24" aria-hidden="true"><path d="M46 12H3M12 3 3 12l9 9" /></svg></button>
        <div className="blurbs" aria-live="polite">
          {projects.map((p) => (
            <article key={p.slug} id={p.slug} className={p === front ? 'on' : ''} inert={p !== front}>
              <h3>{p.short}</h3>
              <p className="kind">{p.kind}</p>
              <p>{p.summary}</p>
              <ul className="tags" aria-label="Main tools">{p.chips.map((c) => <li key={c}>{c}</li>)}</ul>
              <GoLink className="btn solid" href={`/work/${p.slug}`}>Read more<span className="sr"> about {p.short}</span></GoLink>
            </article>
          ))}
        </div>
        <button className="arrow" onClick={() => turn(1)} aria-label="Next project" disabled={n < 2}><svg viewBox="0 0 48 24" aria-hidden="true"><path d="M2 12h43M36 3l9 9-9 9" /></svg></button>
      </div>
    </div>
  );
}
