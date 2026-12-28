import { clamp } from '../../lib/clock.ts';
import { between } from '../../lib/ease.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** How much smaller each flight is than the one above it. The picture of a flight has a hole of just this size. */
const SMALLER = 1.9;
/** How many flights the reader falls, and how far everything turns on the way, in degrees. */
const FALL = 3.5;
const TURN = 105;
/** The first flight, in diagonals of the screen. */
const FIRST = 1.25;
/** The width of `.round` in the styles, in the longer side of the screen. Not measured, because a hidden stage has no size. */
const WIDTH = 2.9;

/** Falls down the middle of a round staircase. Every step of the scroll makes it larger by the same factor. */
export function stairs(stage: HTMLElement): ChapterMotion {
  const well = stage.querySelector<HTMLElement>('[data-stairwell]')!;
  const flights = [...stage.querySelectorAll<HTMLElement>('[data-flight]')].map((flight) => ({
    flight,
    place: Number(flight.dataset.place),
    below: flight.querySelector<HTMLElement>('[data-depth-below]')!,
  }));
  const hall = stage.querySelector<HTMLElement>('[data-hall]')!;
  const caretaker = stage.querySelector<HTMLElement>('[data-caretaker]')!;
  const still = prefersReducedMotion();

  function look(progress: number) {
    const diagonal = Math.hypot(innerWidth, innerHeight);
    const width = WIDTH * Math.max(innerWidth, innerHeight);
    const size = (place: number) => FIRST * diagonal * SMALLER ** (progress * FALL - place);
    const place = (element: HTMLElement, pixels: number, turn: number) =>
      (element.style.transform = `translate(-50%, -50%) rotate(${turn}deg) scale(${pixels / width})`);

    for (const { flight, place: at, below } of flights) {
      place(flight, size(at), progress * TURN + at * 25);
      const hole = size(at + 1) / diagonal;
      flight.style.visibility = hole > 1.02 ? 'hidden' : 'inherit';
      // It gets darker toward the bottom, and lighter as the reader comes down.
      below.style.opacity = String(0.3 * (1 - clamp(hole)));
    }
    // A little larger than the last hole, so no line shows around it.
    place(hall, size(flights.length) * 1.03, progress * TURN);
    caretaker.style.opacity = String(Math.min(between(progress, 0.36, 0.42), 1 - between(progress, 0.68, 0.76)));
  }

  return {
    update(progress) {
      if (!still) return look(progress);
      const { moment, shown } = stills(progress, 3);
      look([0, 0.5, 1][moment]!);
      well.style.opacity = String(shown);
    },
    destroy() {},
  };
}
