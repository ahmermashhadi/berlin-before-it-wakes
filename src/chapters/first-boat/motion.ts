import { clamp } from '../../lib/clock.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The share of the chapter at which the sun is up. The clock shows 07:16 in Istanbul then, and 04:25 in Tokyo. */
const SUNRISE = 0.6;

/**
 * The people of a city at sunrise, on a deck or a platform. The picture gets lighter with the scroll. The ground under the words changes in one short moment instead,
 * because halfway between dark and light no ink could be read on it.
 */
export function firstBoat(stage: HTMLElement): ChapterMotion {
  const sunlit = stage.querySelector<HTMLElement>('[data-sunlit]')!;
  return {
    update(progress) {
      sunlit.style.opacity = String(clamp((progress - 0.25) / 0.6));
      stage.dataset.light = progress > SUNRISE ? 'day' : 'night';
    },
    destroy() {},
  };
}
