import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { shadowAt } from '../../lib/sun.ts';

/** Where the still shadows change, with reduced motion, and the moments they show. */
const CHANGES = [0.2, 0.6];
const STILLS = [0, 0.29, 0.85];

/** Only the shadows move, with the clock: shorter until 12:36, then longer to the other side. */
export const whiteHeat = ({ from, to }: { from: number; to: number }) => (stage: HTMLElement): ChapterMotion => {
  const shadows = [...stage.querySelectorAll<HTMLElement>('[data-shadow]')];
  const still = prefersReducedMotion();

  return {
    update(progress) {
      const shown = still ? STILLS[CHANGES.filter((at) => progress >= at).length]! : progress;
      const { length, lean } = shadowAt(from + (to - from) * shown);
      for (const shadow of shadows) {
        shadow.style.transform = `skewX(${lean}deg) scaleY(${length})`;
        if (still) shadow.style.opacity = String(0.3 * Math.min(...CHANGES.map((at) => clamp(Math.abs(progress - at) / 0.05))));
      }
    },
    destroy() {},
  };
};
