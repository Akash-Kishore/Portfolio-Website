'use client';
import { setHere } from '@/lib/store';
import { calm, place } from './travel';

/** The section an address like /#projects or /#q-quest points to. */
export const target = () => (location.hash.length > 1 ? place(decodeURIComponent(location.hash.slice(1))) : null);

const all = (sel: string, from: ParentNode = document) => [...from.querySelectorAll<HTMLElement>(sel)];

/**
 * The site's one entrance: words and pictures are drawn in from the left, the way the pen lines are.
 * Each section does it once, as it comes into view. Also tells the navigation which section it is over.
 */
export function reveal() {
  const root = document.documentElement;
  const enter = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    enter.unobserve(e.target);
    const el = e.target as HTMLElement;
    el.classList.add('in');
    // The mask would clip long letter tails and focus outlines, so it goes once it has done its job.
    setTimeout(() => el.classList.add('done'), calm() ? 0 : 1300 + Number(el.style.getPropertyValue('--i') || 0) * 80);
  }), { rootMargin: '0px 0px -12% 0px' });
  all('[data-section]').forEach((s) => all('[data-draw]', s).forEach((el) => {
    // Neighbours follow each other. Anything further down the page starts its own count.
    const row = el.parentElement ? [...el.parentElement.children].filter((c) => c.hasAttribute('data-draw')).indexOf(el) : 0;
    el.style.setProperty('--i', String(Math.min(row, 6)));
    enter.observe(el);
  }));
  // A one-pixel line under the navigation decides which ground it sits on. It is set again when the window changes size.
  let line: IntersectionObserver;
  const watch = () => {
    line?.disconnect();
    line = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      root.dataset.over = el.closest<HTMLElement>('[data-section]')!.dataset.ground;
      setHere(el.id);
    }), { rootMargin: `-44px 0px -${Math.max(innerHeight - 45, 0)}px 0px` });
    // A section with stops inside it is followed stop by stop.
    all('[data-section]').forEach((s) => { const stops = all('[data-stop]', s); (stops.length ? stops : [s]).forEach((el) => line.observe(el)); });
  };
  watch();
  addEventListener('resize', watch);
  return () => { enter.disconnect(); line.disconnect(); removeEventListener('resize', watch); };
}
