import { clamp } from '../../lib/clock.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The sun is down at this share of the chapter. */
const SUNSET = 0.4;
/** The first sign comes on at FIRST, the others follow every STEP. */
const FIRST = 0.2;
const STEP = 0.11;
/** From left to right would look planned. */
const ORDER = [3, 0, 4, 1, 5, 2];

/** The daylight goes, and the signs take over. */
export function signs(stage: HTMLElement): ChapterMotion {
  const after = stage.querySelector<HTMLElement>('[data-after]')!;
  const all = [...stage.querySelectorAll<HTMLElement>('[data-sign]')];

  return {
    update(progress) {
      after.style.opacity = String(clamp((progress - 0.15) / 0.5));
      stage.dataset.light = progress > SUNSET ? 'night' : 'day';
      for (const sign of all) sign.dataset.lit = String(progress > FIRST + ORDER.indexOf(Number(sign.dataset.sign)) * STEP);
    },
    destroy() {},
  };
}
