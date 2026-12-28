import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** Each picture shows a fifth of the one before. */
const CLOSER = 5;
/** At this size the soft edge of a picture lies outside the screen, and the one behind it is no longer needed. */
const WHOLE = 2.7;
/** The fall begins and ends at these shares of the chapter. */
const FROM = 0.05;
const TO = 0.88;

/** Falls from high above the city to a single vending machine. */
export function oneLight(stage: HTMLElement): ChapterMotion {
  const views = [...stage.querySelectorAll<HTMLElement>('[data-view]')];
  const steps = views.length - 1;

  if (prefersReducedMotion())
    return {
      update(progress) {
        views.slice(1).forEach((view, i) => (view.style.opacity = String(clamp((progress - (i + 1) / views.length) / 0.08))));
      },
      destroy() {},
    };

  const depth = steps + Math.log(WHOLE) / Math.log(CLOSER);
  return {
    update(progress) {
      const fallen = clamp((progress - FROM) / (TO - FROM)) * depth;
      const sizes = views.map((_, i) => CLOSER ** (fallen - i));
      views.forEach((view, i) => {
        const size = sizes[i]!;
        view.style.transform = `scale(${size})`;
        view.style.opacity = String(i ? clamp((size - 0.2) / 0.2) : 1);
        // Out of sight behind the next one, or still too far away.
        view.style.visibility = (sizes[i + 1] ?? 0) >= WHOLE || (i > 0 && size < 0.2) ? 'hidden' : '';
      });
    },
    destroy() {},
  };
}
