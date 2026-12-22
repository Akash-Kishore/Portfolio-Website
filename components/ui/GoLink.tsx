'use client';
import Link from 'next/link';
import type { ComponentProps, MouseEvent } from 'react';
import { travel } from './travel';

/** An internal link that dissolves into the next page instead of cutting to it. */
export function GoLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    travel(href);
  };
  return <Link href={href} onClick={click} {...rest} />;
}
