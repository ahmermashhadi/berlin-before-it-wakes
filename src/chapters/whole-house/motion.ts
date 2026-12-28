import { between, smooth } from '../../lib/ease.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The view goes back up between these shares, and rests. Then the first street comes through. */
const UP = [0.08, 0.52] as const;
const GONE = [0.66, 0.78] as const;
/** The house is this many screens high in the styles. */
const NEAR = 8.46;
/** Once all of it is seen: how many screens high it is, and where it stands. Beside the words, or above them on an upright screen. */
const WIDE = { high: 0.9, right: 14, up: 5 };
const UPRIGHT = { high: 0.58, right: 0, up: 30 };

/** Goes from the metro all the way back to the roof. It only ever gets smaller, by the same factor for each step. */
export function wholeHouse(stage: HTMLElement): ChapterMotion {
  const whole = stage.querySelector<HTMLElement>('[data-whole]')!;
  const house = stage.querySelector<HTMLElement>('[data-house]')!;
  const still = prefersReducedMotion();
  return {
    update(progress) {
      const way = still ? 1 : smooth(between(progress, ...UP));
      const { high, right, up } = innerWidth > innerHeight ? WIDE : UPRIGHT;
      const size = (high / NEAR) ** way;
      // Moves as much as it shrinks, so the way there is a straight line.
      const moved = (1 - size) / (1 - high / NEAR);
      house.style.transform = `translate(calc(-50% + ${moved * right}vw), ${-moved * up}svh) scale(${size})`;
      whole.style.opacity = String(1 - between(progress, ...GONE));
    },
    destroy() {},
  };
}
