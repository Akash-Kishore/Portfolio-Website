'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Armillary } from '../scene/Armillary';
import { glide } from '../ui/travel';

export type Frame = { tab: string; title?: string; kind?: string; text: ReactNode; cards: { big: string; text: ReactNode }[] };
/** A part of the window with its own heading and its own link in the menu. */
export type Chapter = { id: string; heading: ReactNode; frames: Frame[] };

/**
 * One pinned window with the brass globe in it. Each stretch of scrolling moves on one frame: the globe whirls round,
 * the cards fold into it and the next ones come out. The chapters share the window, and only the heading changes.
 */
export function Globe({ label, chapters }: { label: string; chapters: Chapter[] }) {
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), tabs = useRef<HTMLDivElement>(null);
  const motion = useRef({ progress: 0, at: 0 });
  const [at, setAt] = useState(0);
  const frames = chapters.flatMap((c, chapter) => c.frames.map((f) => ({ ...f, chapter }))), count = frames.length;

  useEffect(() => {
    const el = root.current!;
    let length = 1;
    const read = () => {
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / length)), i = Math.min(count - 1, Math.floor(p * count));
      motion.current.progress = p;
      motion.current.at = i;
      setAt(i);
      [...tabs.current!.children].forEach((b, n) => (b as HTMLElement).style.setProperty('--fill', Math.min(1, Math.max(0, p * count - n)).toFixed(3)));
    };
    // The distance the window stays pinned for.
    const observer = new ResizeObserver(() => { length = Math.max(1, el.offsetHeight - parseFloat(getComputedStyle(el).paddingBottom) - pin.current!.offsetHeight); read(); });
    observer.observe(el);
    addEventListener('scroll', read, { passive: true });
    return () => { observer.disconnect(); removeEventListener('scroll', read); };
  }, [count]);

  const go = (i: number) => {
    const el = root.current!, length = el.offsetHeight - parseFloat(getComputedStyle(el).paddingBottom) - pin.current!.offsetHeight;
    glide(el.getBoundingClientRect().top + scrollY + ((i + 0.4) / count) * length);
  };

  return (
    <section ref={root} className="globe" style={{ '--frames': count } as CSSProperties} data-section="" data-ground="night" aria-label={label}>
      {chapters.map((c, n) => {
        const from = frames.findIndex((f) => f.chapter === n);
        return <div key={c.id} id={c.id} className="stop" data-stop="" style={{ '--from': from, '--span': c.frames.length } as CSSProperties} />;
      })}
      <div ref={pin} className="pin">
        <div className="instrument"><Armillary motion={motion} /></div>
        <div className="over" data-draw="">
          {chapters.map((c, n) => <h2 key={c.id} className={n === frames[at].chapter ? 'on' : ''} aria-hidden={n !== frames[at].chapter}>{c.heading}</h2>)}
        </div>
        {frames.map((f, i) => (
          <div key={f.tab} className={`frame ${i === at ? 'on' : i < at ? 'past' : ''}`} inert={i !== at}>
            <ul className="cards">
              {f.cards.map((c, n) => (
                <li key={c.big} className={`slip s${n}`} style={{ '--n': n } as CSSProperties}><strong>{c.big}</strong><span>{c.text}</span></li>
              ))}
            </ul>
            <div className="words">{f.title && <h3>{f.title}</h3>}{f.kind && <p className="kind">{f.kind}</p>}<p>{f.text}</p></div>
          </div>
        ))}
        <div ref={tabs} className="tabs" role="group" aria-label={`Parts of ${label}`}>
          {frames.map((f, i) => <button key={f.tab} aria-pressed={i === at} onClick={() => go(i)}>{f.tab}</button>)}
        </div>
      </div>
    </section>
  );
}
