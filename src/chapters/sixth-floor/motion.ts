import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** Where the middle of the light is, in percent of the screen, and how it lies there. */
const WALK = [
  { at: 0, x: 17, y: 42, slant: 24, high: 1.15 },
  { at: 0.3, x: 33, y: 60, slant: 14, high: 0.8 },
  { at: 0.55, x: 50, y: 66, slant: 0, high: 0.62 },
  { at: 0.78, x: 66, y: 58, slant: -14, high: 0.8 },
  { at: 1, x: 82, y: 40, slant: -24, high: 1.15 },
];

/** The sun comes in through the only window, and walks across the room. */
export function sixthFloor(stage: HTMLElement): ChapterMotion {
  const sun = stage.querySelector<HTMLElement>('[data-sun]')!;
  const still = prefersReducedMotion();

  function shine(progress: number) {
    const next = Math.max(1, WALK.findIndex(({ at }) => at >= progress));
    const [from, to] = [WALK[next - 1]!, WALK[next]!];
    const share = (progress - from.at) / (to.at - from.at);
    const mix = (key: 'x' | 'y' | 'slant' | 'high') => from[key] + (to[key] - from[key]) * share;
    sun.style.transform = `translate(${mix('x')}vw, ${mix('y')}svh) translate(-50%, -50%) skewX(${mix('slant')}deg) scaleY(${mix('high')})`;
  }

  return {
    update(progress) {
      if (!still) return shine(progress);
      const { moment, shown } = stills(progress, 2);
      shine(moment ? 0.55 : 0.2);
      sun.style.opacity = String(shown);
    },
    destroy() {},
  };
}
