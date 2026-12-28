import { clamp } from '../../lib/clock.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The share of the chapter at which the clock shows 07:58. */
const SUNRISE = 0.5;

/** The sky gets light slowly, and the ground under the words in one short moment. */
export function lateSun(stage: HTMLElement): ChapterMotion {
  const after = stage.querySelector<HTMLElement>('[data-after]')!;
  return {
    update(progress) {
      after.style.opacity = String(clamp((progress - 0.12) / 0.7));
      stage.dataset.light = progress > SUNRISE ? 'day' : 'night';
    },
    destroy() {},
  };
}
