import { useSyncExternalStore } from 'react';

/** Values shared between the loading screen, the painting and the navigation. */
export const live = {
  /** How much of the painting has loaded, 0 to 1. Pages without one count as loaded. */
  loaded: 0,
  /** The number on the loading screen, 0 to 1. The painting's pen lines are drawn in step with it. */
  count: 0,
  /** Set when the counter finishes, or straight away if it is skipped. The paint then runs in. */
  open: false,
  /** How far the paint has spread, 0 to 1. Halfway, it has covered everything behind the words. */
  paint: 0,
  /** Whether the pen lines are being drawn, so the loading screen can step aside and show them. */
  sketch: false,
  /** Whether the painting starts from a dark sky (after the loading screen) or from bare paper. */
  dark: false,
};

let here = '';
const watchers = new Set<() => void>();
/** The section on screen, for the navigation. */
export function setHere(id: string) {
  if (id === here) return;
  here = id;
  watchers.forEach((f) => f());
}
export const useHere = () => useSyncExternalStore((f) => { watchers.add(f); return () => { watchers.delete(f); }; }, () => here, () => '');
