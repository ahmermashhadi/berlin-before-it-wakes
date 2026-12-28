import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The ship comes and goes between these shares of the chapter. */
const FROM = 0.04;
const TO = 0.96;

/** A ship longer than the screen is wide passes in front of the houses, evenly, without a sound. */
export function theStrait(stage: HTMLElement): ChapterMotion {
  const ship = stage.querySelector<HTMLElement>('[data-ship]')!;
  const still = prefersReducedMotion();

  return {
    update(progress) {
      if (still) {
        ship.style.opacity = String(Math.min(clamp((progress - 0.2) / 0.15), clamp((0.8 - progress) / 0.15)));
        return;
      }
      const passed = clamp((progress - FROM) / (TO - FROM));
      // From just outside the right edge to just outside the left. Its own width counts in percent.
      ship.style.transform = `translateX(calc(${(1 - passed) * 100}vw - ${passed * 100}%))`;
    },
    destroy() {},
  };
}
