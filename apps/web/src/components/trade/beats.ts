import { useEffect, useState, useSyncExternalStore } from "react";

/** One moment of a short scene: what it shows, and how long it holds. */
export interface Beat<T> {
  value: T;
  /** Milliseconds before the next beat. The last beat stays. */
  hold: number;
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(change: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/** Whether the visitor asked for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => false);
}

/**
 * Plays beats one after another, and from the first again when the key
 * changes. With reduced motion only the last one shows: where the moment
 * ends.
 */
export function useBeats<T>(beats: readonly Beat<T>[], key: string | number): { value: T; done: boolean } {
  const reduced = useReducedMotion();
  const [at, setAt] = useState({ key, index: 0 });
  const last = beats.length - 1;
  const index = reduced ? last : at.key === key ? Math.min(at.index, last) : 0;
  const hold = beats[index].hold;
  useEffect(() => {
    if (index >= last) return;
    const timer = window.setTimeout(() => setAt({ key, index: index + 1 }), hold);
    return () => window.clearTimeout(timer);
  }, [key, index, last, hold]);
  return { value: beats[index].value, done: index >= last };
}
