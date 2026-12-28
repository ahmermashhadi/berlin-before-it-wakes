import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The rope is off between these shares of the chapter. */
const FROM = 0.38;
const TO = 0.9;

/** Two halves of a sentence drift to the two sides, evenly, as boats do. */
export function lastBoat(stage: HTMLElement): ChapterMotion {
  const line = stage.querySelector<HTMLElement>('[data-line]')!;
  const west = stage.querySelector<HTMLElement>('[data-west]')!;
  const east = stage.querySelector<HTMLElement>('[data-east]')!;
  const boat = stage.querySelector<HTMLElement>('[data-boat]')!;
  if (prefersReducedMotion()) return { update() {}, destroy() {} };

  /** How far each half may go, across the screen or up and down on an upright phone. */
  let ways = { x: [0, 0], y: [0, 0] };
  let shown = 0;

  /** The letters, not their box, which stays as wide as before its line broke. */
  function letters(half: HTMLElement) {
    half.style.transform = '';
    const range = document.createRange();
    range.selectNodeContents(half);
    return range.getBoundingClientRect();
  }

  function measure() {
    const [first, second] = [letters(west), letters(east)];
    const style = getComputedStyle(line);
    const [left, right, top, bottom] = [style.paddingLeft, style.paddingRight, style.paddingTop, style.paddingBottom].map(parseFloat) as [number, number, number, number];
    const upright = style.flexDirection === 'column';
    ways = upright
      ? { x: [0, 0], y: [top - first.top, line.offsetHeight - bottom - second.bottom] }
      : { x: [left - first.left, line.offsetWidth - right - second.right], y: [0, 0] };
  }

  function update(progress: number) {
    shown = progress;
    const gone = clamp((progress - FROM) / (TO - FROM));
    [west, east].forEach((half, i) => (half.style.transform = `translate(${ways.x[i]! * gone}px, ${ways.y[i]! * gone}px)`));
    boat.style.transform = `translateX(${gone * 34}vw) scale(${1 - gone * 0.3})`;
  }

  // Also runs when the scene appears and when the screen changes.
  const sizes = new ResizeObserver(() => {
    if (!line.offsetWidth) return;
    measure();
    update(shown);
  });
  for (const part of [line, west, east]) sizes.observe(part);
  return { update, destroy: () => sizes.disconnect() };
}
