'use client';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from 'lenis';
import { Cursor } from './Cursor';
import { Intro } from './Intro';
import { Nav } from './Nav';
import { reveal, target } from './reveal';
import { arrive, calm, jump, registerRouter, registerScroll } from './travel';

let lenis: Lenis | null = null;

/** Everything that outlives a page: the loading screen, the navigation, the cursor and smooth scrolling. */
export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [ready, setReady] = useState(false);
  const opened = useCallback(() => setReady(true), []);

  useEffect(() => registerRouter((href) => router.push(href)), [router]);

  useEffect(() => {
    if (calm()) return;
    lenis = new Lenis({ lerp: 0.11, autoRaf: true });
    return () => { lenis?.destroy(); lenis = null; };
  }, []);

  useLayoutEffect(() => {
    registerScroll((to, quick) => {
      lenis?.resize(); // The page may have just changed height.
      if (lenis) lenis.scrollTo(to, quick ? { immediate: true, force: true } : { duration: 1.2 });
      else if (typeof to === 'number') scrollTo(0, to);
      else to.scrollIntoView();
    });
    // How far down the page you are. The hand in the logo turns with it.
    // The number goes on the hand alone: set on the page, it would restyle every element at each step of the scroll.
    const root = document.documentElement, hand = document.querySelector<SVGElement>('.mark-hand');
    const read = () => {
      hand?.style.setProperty('--read', (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
      root.classList.toggle('scrolled', scrollY > innerHeight * 0.3);
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, [path]);

  useEffect(() => {
    document.documentElement.classList.toggle('locked', !ready);
    if (ready) lenis?.start(); else lenis?.stop();
  }, [ready]);

  useLayoutEffect(() => {
    // The page is alive, so the words can wait for the loading screen however long it takes.
    document.querySelector('main')?.classList.add('on');
    lenis?.scrollTo(0, { immediate: true, force: true });
    scrollTo(0, 0);
    // Coming back to a section shows it as it was left, already drawn.
    const to = target();
    to?.closest('[data-section]')?.querySelectorAll('[data-draw]').forEach((el) => el.classList.add('in', 'done'));
    jump(to, true);
    arrive();
  }, [path]);

  useEffect(() => (ready ? reveal() : undefined), [path, ready]);

  return (
    <>
      <a className="skip-link" href="#page">Skip to content</a>
      <Nav />
      <main id="page" key={path}>{children}</main>
      <Intro onOpen={opened} />
      <Cursor />
    </>
  );
}
