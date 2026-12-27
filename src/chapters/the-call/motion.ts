import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** Each ring starts this much of the chapter after the one before it, and takes as long to light. */
const STEP = 0.12;
/** With reduced motion, two rings light at once at each of these moments. */
const CALM = [0.2, 0.45, 0.7];

export function theCall(stage: HTMLElement): ChapterMotion {
  const rings = [...stage.querySelectorAll<HTMLElement>('[data-ring]')];
  const wave = stage.querySelector<HTMLElement>('[data-wave]')!;
  const still = prefersReducedMotion();

  return {
    update(progress) {
      rings.forEach((ring, i) => {
        const lit = still ? Number(progress >= CALM[Math.floor(i / 2)]!) : clamp((progress - STEP * (i + 1)) / STEP);
        ring.style.opacity = String(lit);
      });
      if (still) return;
      const spread = clamp((progress - 0.06) / 0.8);
      wave.style.transform = `scale(${0.12 + spread * 1.9})`;
      wave.style.opacity = String(clamp(spread / 0.08) * (1 - spread));
    },
    destroy() {},
  };
}
