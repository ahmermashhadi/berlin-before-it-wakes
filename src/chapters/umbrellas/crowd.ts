import { clamp } from '../../lib/clock.ts';

/** Everything here is measured in umbrella widths. */
export type Walker = {
  from: 'left' | 'right';
  lane: number;
  /** How far behind the edge of the road they wait. Below 0 they already stand on it. */
  behind: number;
};

/** Lanes lie this far apart, so two umbrellas pass each other with a little air. */
export const LANE = 1.08;
export const LANES = 9;
const EACH = 4;
/** Longer than the longest queue. */
const QUEUE = 7;
/** Green at the first, and the road is empty again at the second. */
const GREEN = [0.08, 0.98] as const;

/** Two crowds that face each other, in lanes that take turns. */
export function crowd(): Walker[] {
  return Array.from({ length: LANES * EACH }, (_, i) => {
    const lane = Math.floor(i / EACH);
    const place = i % EACH;
    return { from: lane % 2 ? 'right' : 'left', lane, behind: place * 1.45 - 0.55 + ((lane * 5) % 7) * 0.07 + ((lane * 3 + place * 5) % 4) * 0.08 };
  });
}

/** Where someone is on a road that is `wide`. */
export function walked({ from, lane, behind }: Walker, progress: number, wide: number): { x: number; y: number } {
  const along = clamp((progress - GREEN[0]) / (GREEN[1] - GREEN[0])) * (wide + QUEUE) - behind;
  return { x: from === 'left' ? along : wide - along, y: (lane + 0.5) * LANE + Math.sin(along * 0.9 + lane) * 0.03 };
}
