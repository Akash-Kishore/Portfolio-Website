'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useHere } from '@/lib/store';
import { GoLink } from './GoLink';
import { Mark } from './Mark';

const LINKS = [['projects', 'Projects'], ['research', 'Research'], ['achievements', 'Achievements'], ['experience', 'Experience'], ['certifications', 'Certifications'], ['skills', 'Skills'], ['extracurriculars', 'Extracurriculars'], ['hobbies', 'Hobbies'], ['contact', 'Contact']] as const;

export function Nav() {
  const path = usePathname(), here = useHere();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open]);
  const active = (id: string) => (path === '/' ? here === id : path.startsWith('/work') && id === 'projects');
  return (
    <header className={`nav ${open ? 'open' : ''} ${path === '/' ? 'home' : ''}`}>
      <GoLink href="/" className="mark" aria-label="Akash Kishore, home"><Mark /></GoLink>
      <button className="menu" aria-expanded={open} aria-controls="links" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="links" aria-label="Main">
        {LINKS.map(([id, label]) => (
          <GoLink key={id} href={`/#${id}`} aria-current={active(id) ? 'true' : undefined} onClick={() => setOpen(false)}>{label}</GoLink>
        ))}
        <GoLink className="btn" href="/resume" aria-current={path === '/resume' ? 'page' : undefined}>Résumé</GoLink>
      </nav>
    </header>
  );
}
