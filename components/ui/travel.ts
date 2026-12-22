'use client';

let push: ((href: string) => void) | null = null;
let scroller: ((to: number | HTMLElement, quick?: boolean) => void) | null = null;
let landed: (() => void) | null = null;
export const registerRouter = (fn: (href: string) => void) => { push = fn; };
export const registerScroll = (fn: typeof scroller) => { scroller = fn; };

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scrolls to a section, smoothly unless told otherwise. */
export function jump(el: HTMLElement | null, quick = false) {
  if (el) scroller?.(el, quick || calm());
}

/** Scrolls to a height on the page. */
export const glide = (y: number) => scroller?.(y, calm());

/** A link's place on the page: a section, or one stop inside a pinned one. */
export const place = (id: string) => document.getElementById(id)?.closest<HTMLElement>('[data-stop], [data-section]') ?? null;

/** Links to a section on this page scroll. Links to another page dissolve into it, and a project's cover travels along. */
export function travel(href: string) {
  const [path, hash] = href.split('#');
  if ((path || location.pathname) === location.pathname) {
    history.replaceState(null, '', hash ? `#${hash}` : location.pathname);
    return hash ? jump(place(hash)) : scroller?.(0, calm());
  }
  if (!push) return;
  if (calm() || !document.startViewTransition) return push(href);
  document.startViewTransition(() => new Promise<void>((done) => {
    landed = done;
    setTimeout(done, 1500);
    push!(href);
  }));
}

/** Called once the new page is in place. */
export function arrive() {
  landed?.();
  landed = null;
}
