import { clamp } from '../../lib/clock.ts';
import type { ChapterMotion } from '../../lib/story.ts';

export function sunrise(stage: HTMLElement): ChapterMotion {
  const day = stage.querySelector<HTMLElement>('[data-day]')!;
  const wash = (tone: 'night' | 'day') => stage.querySelector<HTMLElement>(`[data-wash="${tone}"]`)!;
  const nightWash = wash('night');
  const dayWash = wash('day');

  return {
    update(progress) {
      day.style.opacity = String(progress);
      const turned = clamp((progress - 0.4) / 0.2);
      nightWash.style.opacity = String(1 - turned);
      dayWash.style.opacity = String(turned);
    },
    destroy() {},
  };
}
