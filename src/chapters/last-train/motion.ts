import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The doors shut between these shares of the chapter, and only then does the train leave. */
const SHUT = [0.28, 0.48] as const;
const LEAVES = 0.55;
/** The platform is out of sight. */
const GONE = 0.86;
/** So much of the screen each half has to cross. */
const WAY = 46;
/** What readers see who asked for less motion: open, shut, under way. */
const MOMENTS = [0.1, 0.52, 0.92];

/** From inside the train: two halves close, and the city starts to pass. */
export function lastTrain(stage: HTMLElement): ChapterMotion {
  const ride = stage.querySelector<HTMLElement>('[data-ride]')!;
  const platform = stage.querySelector<HTMLElement>('[data-platform]')!;
  const lights = stage.querySelector<HTMLElement>('[data-city-lights]')!;
  const doors = [...stage.querySelectorAll<HTMLElement>('[data-door]')];
  const still = prefersReducedMotion();

  function draw(progress: number) {
    const share = clamp((progress - SHUT[0]) / (SHUT[1] - SHUT[0]));
    const open = 1 - share * share * (3 - 2 * share);
    doors.forEach((door, i) => (door.style.transform = `translateX(${(i ? 1 : -1) * open * WAY}vw)`));
    // Slowly at first, as trains do.
    const left = clamp((progress - LEAVES) / (GONE - LEAVES)) ** 2;
    platform.style.transform = `translateX(calc(${-left} * (50vw + 50% + 1px)))`;
    lights.style.transform = `translateX(${-(clamp((progress - LEAVES) / (1 - LEAVES)) ** 1.7) * 49}%)`;
  }

  return {
    update(progress) {
      if (!still) return draw(progress);
      const { moment, shown } = stills(progress, MOMENTS.length);
      ride.style.opacity = String(shown);
      draw(MOMENTS[moment]!);
    },
    destroy() {},
  };
}
