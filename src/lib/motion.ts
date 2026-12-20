/**
 * Shared timing so entrances never play hidden behind the Festora intro or the
 * route curtain. Read once, when a component mounts (client only).
 */
type FestoraWindow = Window & { __festoraIntroDone?: boolean; __festoraNavAt?: number; __festoraNavigated?: boolean };

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function entranceDelay(): number {
  if (typeof window === 'undefined') return 0;
  const w = window as FestoraWindow;
  const introPlaying = document.documentElement.dataset.intro !== 'seen' && !w.__festoraIntroDone;
  if (introPlaying) return 2.75;
  if (w.__festoraNavAt) {
    const since = (performance.now() - w.__festoraNavAt) / 1000;
    if (since < 0.3) return 0.3 - since;
  }
  return 0;
}

export function markIntroDone() {
  (window as FestoraWindow).__festoraIntroDone = true;
}

export function markNavigated() {
  const w = window as FestoraWindow;
  w.__festoraNavigated = true;
  w.__festoraNavAt = performance.now();
}

/** True for any route render after the very first page load. */
export function hasNavigated() {
  return typeof window !== 'undefined' && !!(window as FestoraWindow).__festoraNavigated;
}
