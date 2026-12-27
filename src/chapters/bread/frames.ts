import { clamp } from '../../lib/clock.ts';

export const frameIndex = (progress: number, count: number): number => Math.round(clamp(progress) * (count - 1));

export function nearestLoaded(index: number, loaded: ReadonlySet<number>): number | null {
  let best: number | null = null;
  for (const candidate of loaded) {
    if (best === null || Math.abs(candidate - index) < Math.abs(best - index)) best = candidate;
  }
  return best;
}

/** A coarse pass first, so scrolling works early, then everything between. */
export function loadOrder(count: number): number[] {
  const all = Array.from({ length: count }, (_, i) => i);
  return [...all.filter((i) => i % 8 === 0), ...all.filter((i) => i % 8 !== 0)];
}
