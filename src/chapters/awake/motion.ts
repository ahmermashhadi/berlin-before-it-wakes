import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

export function awake(stage: HTMLElement): ChapterMotion {
  const cuts = [...stage.querySelectorAll<HTMLElement>('[data-cut]')];
  if (prefersReducedMotion()) stage.dataset.calm = 'true';
  return {
    update(progress) {
      const current = Math.min(cuts.length - 1, Math.floor((progress / 0.75) * cuts.length));
      cuts.forEach((cut, i) => (cut.style.opacity = i === current ? '1' : '0'));
    },
    destroy() {},
  };
}
