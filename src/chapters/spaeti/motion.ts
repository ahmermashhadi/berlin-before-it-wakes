import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** When each door opens, from left to right. The middle one first, because a phone shows only that one. */
const OPENS = [0.32, 0.08, 0.56];
const OPENING = 0.2;
/** Some light comes through a closed door. */
const BEHIND_GLASS = 0.2;

const easeInOut = (t: number) => t * t * (3 - 2 * t);

export function spaeti(stage: HTMLElement): ChapterMotion {
  const find = (part: string) => [...stage.querySelectorAll<HTMLElement>(`[data-${part}]`)];
  const [doors, shelves, spills] = [find('door'), find('shelf'), find('spill')];
  const still = prefersReducedMotion();

  return {
    update(progress) {
      OPENS.forEach((from, i) => {
        const open = easeInOut(clamp((progress - from) / OPENING));
        if (still) doors[i]!.style.opacity = String(1 - open);
        else doors[i]!.style.transform = `rotateY(${-open * 104}deg)`;
        shelves[i]!.style.opacity = String(BEHIND_GLASS + (1 - BEHIND_GLASS) * open);
        spills[i]!.style.opacity = String(open);
      });
    },
    destroy() {},
  };
}
