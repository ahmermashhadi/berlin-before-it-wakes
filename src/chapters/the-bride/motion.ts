import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** How far each street passes, in screen widths, from far to near. */
const WAYS = [60, 140, 300];
/** Where the still views change, with reduced motion. */
const CHANGES = [0.4, 0.65];

/** The painted bus drives by, then the reader sits in it and the street passes sideways. */
export function theBride(stage: HTMLElement): ChapterMotion {
  const ride = stage.querySelector<HTMLElement>('[data-ride]')!;
  const bus = stage.querySelector<HTMLElement>('[data-bus]')!;
  const streets = [...stage.querySelectorAll<HTMLElement>('[data-pass]')];
  const drive = (way: number) => streets.forEach((street, i) => (street.style.transform = `translateX(${-way * WAYS[i]!}vw)`));

  if (prefersReducedMotion()) {
    return {
      update(progress) {
        drive(0.1 + CHANGES.filter((at) => progress >= at).length * 0.37);
        ride.style.opacity = String(Math.min(...CHANGES.map((at) => clamp(Math.abs(progress - at) / 0.04))));
        bus.style.opacity = String(clamp(1 - progress / 0.15) + clamp((progress - 0.8) / 0.13));
      },
      destroy() {},
    };
  }

  return {
    update(progress) {
      drive(clamp((progress - 0.12) / 0.78));
      const back = clamp((progress - 0.8) / 0.13);
      // It leaves to the left and comes back from the right, until its end is level with the screen's.
      bus.style.transform = back > 0 ? `translateX(calc(100vw - ${back * 100}%))` : `translateX(${-clamp(progress / 0.15) * 100}%)`;
    },
    destroy() {},
  };
}
