import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The first plate comes at FIRST, the others follow every STEP, and each takes ARRIVAL of the chapter. */
const FIRST = 0.06;
const STEP = 0.066;
const ARRIVAL = 0.12;

/** Small plates come in from both sides until the table is full. */
export function theTable(stage: HTMLElement): ChapterMotion {
  const plates = [...stage.querySelectorAll<HTMLElement>('[data-plate]')];
  const still = prefersReducedMotion();

  return {
    update(progress) {
      plates.forEach((plate, i) => {
        const here = clamp((progress - FIRST - i * STEP) / ARRIVAL);
        if (still) {
          plate.style.opacity = String(here);
          return;
        }
        const away = (1 - here) ** 4;
        const side = i % 2 ? 1 : -1;
        plate.style.transform = `translateX(${side * away * 105}vw) rotate(${side * away * 120}deg)`;
      });
    },
    destroy() {},
  };
}
