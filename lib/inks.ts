import type { CSSProperties } from 'react';

/** Each project's own colour: `bright` on black pages, `deep` on paper. They match the covers. */
const inks: Record<string, { bright: string; deep: string }> = {
  'weather-hazards': { bright: '#9CC3CF', deep: '#1F5567' },
  'qubit-tracking': { bright: '#DDB6E6', deep: '#6E327D' },
  'q-quest': { bright: '#E2AE48', deep: '#7A520F' },
  'traffic-signs': { bright: '#F26F54', deep: '#A6331E' },
  'home-energy': { bright: '#ABC9A6', deep: '#2B5C42' },
};
export const inkOf = (slug: string) => ({ '--bright': inks[slug].bright, '--deep': inks[slug].deep }) as CSSProperties;
export const moonInks = Object.values(inks).map((i) => i.deep);
