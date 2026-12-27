import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

export function firstTrain(stage: HTMLElement): ChapterMotion {
  const train = stage.querySelector<HTMLElement>('[data-train]')!;
  const backdrop = stage.querySelector<HTMLElement>('[data-backdrop]')!;
  const words = stage.querySelector<HTMLElement>('.words')!;
  const still = prefersReducedMotion();
  if (still) stage.dataset.still = 'true';

  return {
    update(progress) {
      // The scene behind changes while the train hides everything.
      backdrop.style.visibility = progress < 0.5 ? 'inherit' : 'hidden';
      if (still) {
        const shown = clamp((progress - 0.1) / 0.2) * (1 - clamp((progress - 0.7) / 0.2));
        train.style.opacity = words.style.opacity = String(shown);
        return;
      }
      // Three screens wide, from just outside the right edge to just outside the left.
      train.style.transform = `translateX(${100 - progress * 400}vw)`;
      words.style.transform = `translateX(${100 - progress * 320}vw)`;
    },
    destroy() {},
  };
}
