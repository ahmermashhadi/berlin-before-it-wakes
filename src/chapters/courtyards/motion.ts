import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { STEP } from './depth.ts';

/** Walks forward: every gate grows until its hole is as large as the screen, then the yard behind it takes over. */
export function courtyards(stage: HTMLElement): ChapterMotion {
  const all = stage.querySelector<HTMLElement>('[data-yards]')!;
  const yards = [...stage.querySelectorAll<HTMLElement>('[data-yard]')];
  const gates = yards.length - 1;
  const still = prefersReducedMotion();

  return {
    update(progress) {
      let walked = clamp((progress - 0.04) / 0.8) * gates;
      if (still) {
        // One still view after another, through the background.
        const view = clamp(progress) * yards.length;
        walked = Math.min(gates, Math.floor(view));
        const toChange = Math.min(...yards.slice(1).map((_, i) => Math.abs(view - i - 1)));
        all.style.opacity = String(clamp(toChange / 0.15));
      }
      yards.forEach((yard, i) => {
        const away = i - walked;
        yard.style.visibility = away <= -1 ? 'hidden' : '';
        yard.style.transform = `scale(${STEP ** -away})`;
        yard.style.opacity = String(clamp((away + 1) / 0.1));
      });
    },
    destroy() {},
  };
}
