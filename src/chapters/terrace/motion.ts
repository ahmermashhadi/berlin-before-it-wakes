import { between, smooth } from '../../lib/ease.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** When the first chair leaves the door, how long each one takes, and how far apart they come. */
const FROM = 0.08;
const EACH = 0.14;
const EVERY = 0.055;
/** How wide a folded chair is. */
const FOLDED = 0.2;

/** Carries twelve chairs out of the café and opens them. All of them face the street. */
export function terrace(stage: HTMLElement): ChapterMotion {
  const chairs = [...stage.querySelectorAll<SVGElement>('[data-chair]')];
  const still = prefersReducedMotion();

  return {
    update(progress) {
      if (still) {
        const { moment, shown } = stills(progress, 2);
        chairs.forEach((chair) => {
          chair.style.opacity = String(shown);
          chair.style.transform = moment ? 'none' : `scaleX(${FOLDED})`;
        });
        return;
      }
      chairs.forEach((chair, i) => {
        const way = between(progress, FROM + i * EVERY, FROM + i * EVERY + EACH);
        const carried = 1 - smooth(between(way, 0, 0.6));
        const open = FOLDED + (1 - FOLDED) * smooth(between(way, 0.55, 1));
        chair.style.opacity = String(between(way, 0, 0.12));
        chair.style.transform = way === 1 ? 'none' : `translate(calc(var(--to-door) * ${carried}), ${-carried * 5}svh) scaleX(${open})`;
      });
    },
    destroy() {},
  };
}
