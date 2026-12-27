import { clamp } from '../../lib/clock.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** Turns the first picture into the second, and the ground under the words with it. */
export const sunrise = ({ to }: { to: 'day' | 'night' }) => (stage: HTMLElement): ChapterMotion => {
  const after = stage.querySelector<HTMLElement>('[data-after]')!;
  const wash = (tone: 'night' | 'day') => stage.querySelector<HTMLElement>(`[data-wash="${tone}"]`)!;
  const oldWash = wash(to === 'day' ? 'night' : 'day');
  const newWash = wash(to);

  return {
    update(progress) {
      after.style.opacity = String(progress);
      const turned = clamp((progress - 0.4) / 0.2);
      oldWash.style.opacity = String(1 - turned);
      newWash.style.opacity = String(turned);
      stage.dataset.light = (turned > 0.5) === (to === 'day') ? 'day' : 'night';
    },
    destroy() {},
  };
};
