import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** When each column starts to arrive, from left to right, and how long it takes. */
const ARRIVALS = [0, 0.05, 0.1];
const ARRIVAL = 0.25;
/** The one dish takes over here, with reduced motion. */
const SWAP = 0.55;

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** Dishes arrive in columns and spread. Then the middle one opens until it fills the screen. */
export function burnsRoad(stage: HTMLElement): ChapterMotion {
  const grid = stage.querySelector<HTMLElement>('[data-dishes]')!;
  const dishes = [...stage.querySelectorAll<HTMLElement>('[data-dish]')];
  const still = prefersReducedMotion();
  /** What it takes to bring the middle dish over the whole screen. */
  let opening = { x: 0, y: 0, scale: 1 };
  let ready = false;
  let shown = 0;

  function measure() {
    const middle = dishes[4]!;
    const [width, height] = [stage.offsetWidth, stage.offsetHeight];
    opening = {
      x: width / 2 - (grid.offsetLeft + middle.offsetLeft + middle.offsetWidth / 2),
      y: height / 2 - (grid.offsetTop + middle.offsetTop + middle.offsetHeight / 2),
      // A little more than needed, so no line of the background is left at an edge.
      scale: Math.max(width / middle.offsetWidth, height / middle.offsetHeight) * 1.01,
    };
    ready = true;
  }

  const open = (share: number) => `translate(${opening.x * share}px, ${opening.y * share}px) scale(${opening.scale ** share})`;

  function update(progress: number) {
    shown = progress;
    if (!ready) return;
    if (still) {
      const swapped = progress >= SWAP;
      grid.style.opacity = String(swapped ? clamp((progress - SWAP) / 0.12) : Math.min(clamp((progress - 0.02) / 0.12), clamp((SWAP - progress) / 0.08)));
      dishes.forEach((dish, i) => (dish.style.transform = swapped && i === 4 ? open(1) : ''));
      return;
    }
    const spread = easeInOut(clamp((progress - 0.35) / 0.25));
    const opened = easeInOut(clamp((progress - 0.6) / 0.28));
    dishes.forEach((dish, i) => {
      if (i === 4 && opened > 0) {
        dish.style.transform = open(opened);
        return;
      }
      const column = (i % 3) - 1;
      const row = Math.floor(i / 3) - 1;
      const away = 1 - easeOut(clamp((progress - ARRIVALS[column + 1]!) / ARRIVAL));
      const x = column * (spread * 2 + opened * 60);
      const y = row * (spread * 3 + opened * 70) + away * (column ? 75 : -75);
      dish.style.transform = `translate(${x}vw, ${y}svh)`;
    });
  }

  // Also runs when the scene appears and when the screen changes.
  const sizes = new ResizeObserver(() => {
    if (!grid.offsetWidth) return;
    measure();
    update(shown);
  });
  sizes.observe(grid);

  return { update, destroy: () => sizes.disconnect() };
}
