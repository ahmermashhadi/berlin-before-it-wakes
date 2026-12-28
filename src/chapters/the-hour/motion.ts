import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The windows open just before the clock strikes nine, in the middle of the chapter. */
const OPENS = [0.42, 0.49] as const;
const PASSES = [0.5, 0.9] as const;
const SHUTS = [0.9, 0.97] as const;
const FIGURES = 12;
/** How far each part turns over the chapter, in degrees, and where it starts. Faster than in truth, so it can be seen. */
const TURNS: Record<string, [from: number, by: number]> = { ring: [-40, 70], moon: [150, -130], sun: [-62, 74] };
/** What readers see who asked for less motion: before, during and after. */
const MOMENTS = [0.2, 0.68, 0.99];

const between = (progress: number, [from, to]: readonly [number, number]) => clamp((progress - from) / (to - from));

/** An old clock: rings and hands turn, and on the hour twelve figures pass two small windows. */
export function theHour(stage: HTMLElement): ChapterMotion {
  const clock = stage.querySelector<HTMLElement>('[data-tower-clock]')!;
  const turning = [...stage.querySelectorAll<HTMLElement>('[data-turn]')];
  const shutters = [...stage.querySelectorAll<HTMLElement>('[data-shutter]')];
  const rows = [...stage.querySelectorAll<HTMLElement>('[data-figures]')];
  const still = prefersReducedMotion();

  function draw(progress: number) {
    for (const part of turning) {
      const [from, by] = TURNS[part.dataset.turn!]!;
      part.style.transform = `rotate(${from + by * progress}deg)`;
    }
    const shut = 1 - between(progress, OPENS) + between(progress, SHUTS);
    for (const shutter of shutters) shutter.style.transform = `scaleX(${0.08 + 0.92 * shut})`;
    // From before the first figure to behind the last. The second window is one figure ahead.
    const passed = -1 + between(progress, PASSES) * (FIGURES + 1);
    rows.forEach((row, i) => (row.style.transform = `translateX(${(-(passed + i) / FIGURES) * 100}%)`));
  }

  return {
    update(progress) {
      if (!still) return draw(progress);
      const { moment, shown } = stills(progress, MOMENTS.length);
      clock.style.opacity = String(shown);
      draw(MOMENTS[moment]!);
    },
    destroy() {},
  };
}
