import { between, smooth } from '../../lib/ease.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The view rests on each floor, and goes down between these shares of the chapter. */
const DOWN = [[0.22, 0.4], [0.6, 0.78]] as const;
/** When each pair opens by itself, floor by floor. */
const OPENS = [0.05, 0.1, 0.15, 0.44, 0.49, 0.54, 0.82, 0.87, 0.92];
/** Before its floor comes into view, every pair is closed again, even one that was pressed. */
const COMES = [0, 0.22, 0.6];

/** Nine windows on three floors, and a minute of somebody's day behind each. */
export function shutters(stage: HTMLElement): ChapterMotion {
  const front = stage.querySelector<HTMLElement>('[data-front-of-house]')!;
  const pairs = [...stage.querySelectorAll<HTMLElement>('[data-shutters]')];
  const pressed = pairs.map(() => false);
  const still = prefersReducedMotion();
  // Never prevents what the browser would do, so a finger that begins here can still scroll.
  pairs.forEach((pair, i) =>
    pair.addEventListener('pointerdown', () => {
      pressed[i] = true;
      pair.dataset.open = 'true';
    }),
  );

  return {
    update(progress) {
      const depth = DOWN.reduce((sum, [from, to]) => sum + (still ? Number(progress > (from + to) / 2) : smooth(between(progress, from, to))), 0);
      front.style.transform = `translateY(${-depth * 100}%)`;
      if (still) front.style.opacity = String(Math.min(1, ...DOWN.map(([from, to]) => Math.abs(progress - (from + to) / 2) / 0.05)));
      pairs.forEach((pair, i) => {
        if (progress <= COMES[Math.floor(i / 3)]!) pressed[i] = false;
        pair.dataset.open = String(pressed[i] || progress >= OPENS[i]!);
      });
    },
    destroy() {},
  };
}
