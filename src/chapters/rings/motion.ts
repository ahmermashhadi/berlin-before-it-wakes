import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The first ring falls at FIRST, the others follow every STEP, and each takes FALL of the chapter. */
const FIRST = 0.06;
const STEP = 0.048;
const FALL = 0.09;

/** Rings of bread fall onto a tray until they are a tower. */
export function rings(stage: HTMLElement): ChapterMotion {
  const tower = stage.querySelector<HTMLElement>('[data-tower]')!;
  const all = [...stage.querySelectorAll<HTMLElement>('[data-ring]')];
  if (prefersReducedMotion())
    return {
      update: (progress) => void (tower.style.opacity = String(clamp((progress - 0.15) / 0.2))),
      destroy() {},
    };

  return {
    update(progress) {
      all.forEach((ring, i) => {
        const fallen = clamp((progress - FIRST - i * STEP) / FALL);
        // Faster and faster, as things fall.
        ring.style.transform = `translateY(${-(1 - fallen ** 2) * 115}svh) rotate(${(1 - fallen) * (i % 2 ? 22 : -22)}deg)`;
      });
    },
    destroy() {},
  };
}
