import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** Where the lamps stand, in shares of the bridge. */
export const LAMPS = [0.08, 0.24, 0.4, 0.56, 0.72, 0.88];
/** The sun is down at this share of the chapter. */
const SUNSET = 0.5;
/** Steps the lamplighter takes over the bridge. */
const STEPS = 34;

/** The lamplighter crosses the bridge, and a lamp comes on wherever they have been. */
export function lampsByHand(stage: HTMLElement): ChapterMotion {
  const after = stage.querySelector<HTMLElement>('[data-after]')!;
  const quay = stage.querySelector<HTMLElement>('[data-quay]')!;
  const walker = stage.querySelector<HTMLElement>('[data-walker]')!;
  const lamps = [...stage.querySelectorAll<HTMLElement>('[data-lamp]')];
  const still = prefersReducedMotion();

  return {
    update(progress) {
      after.style.opacity = String(clamp((progress - 0.1) / 0.62));
      stage.dataset.light = progress > SUNSET ? 'night' : 'day';
      const along = -0.05 + progress * 1.08;
      lamps.forEach((lamp, i) => (lamp.dataset.lit = String(along >= LAMPS[i]!)));

      const [long, wide] = [quay.clientWidth, stage.clientWidth];
      const at = still ? 0.48 : along;
      const step = still ? 0 : Math.abs(Math.sin(progress * STEPS * Math.PI));
      walker.style.transform = `translate(${at * long}px, ${-step * 0.7}svh)`;
      // On an upright phone the bridge is longer than the screen, and the view goes along.
      quay.style.transform = `translateX(${-clamp((at * long - wide * 0.45) / Math.max(1, long - wide)) * (long - wide)}px)`;
    },
    destroy() {},
  };
}
