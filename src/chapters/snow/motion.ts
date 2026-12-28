import gsap from 'gsap';
import { clamp } from '../../lib/clock.ts';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** How far the wind can blow each distance, in percent of the screen. The nearest flakes move the most. */
const BLOWN = [3, 7, 14];

/** The roofs turn white, and the wind comes from the cursor. */
export function snow(stage: HTMLElement): ChapterMotion {
  const after = stage.querySelector<HTMLElement>('[data-after]')!;
  const fall = stage.querySelector<HTMLElement>('[data-snowfall]')!;
  const still = prefersReducedMotion();

  let stopCursor = () => {};
  if (hasFinePointer() && !still) {
    const layers = [...stage.querySelectorAll<HTMLElement>('[data-wind]')].map((layer) => gsap.quickTo(layer, 'x', { duration: 0.8, ease: 'power2' }));
    const follow = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return;
      const side = event.clientX / stage.clientWidth - 0.5;
      layers.forEach((blow, i) => blow((side * 2 * BLOWN[i]! * stage.clientWidth) / 100));
    };
    addEventListener('pointermove', follow, { passive: true });
    stopCursor = () => removeEventListener('pointermove', follow);
  }

  return {
    update(progress) {
      after.style.opacity = String(clamp((progress - 0.12) / 0.62));
      if (!still) fall.style.opacity = String(clamp(0.25 + progress * 1.6));
    },
    destroy: () => stopCursor(),
  };
}
