import { clamp } from '../../lib/clock.ts';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The view rests at each depth, and sinks between these shares of the chapter. */
const SINKS = [[0.2, 0.42], [0.58, 0.8]] as const;
/** By touch, a line trembles whenever the chapter has moved on by this much. */
const EVERY = 0.03;

const between = (progress: number, from: number, to: number) => clamp((progress - from) / (to - from));
const smooth = (share: number) => share * share * (3 - 2 * share);

/** Follows the fishing lines from the railing of the bridge down into the water. */
export function theLines(stage: HTMLElement): ChapterMotion {
  const depths = stage.querySelector<HTMLElement>('[data-depths]')!;
  const parts = [...stage.querySelectorAll<HTMLElement>('[data-part]')];
  const fish = stage.querySelector<HTMLElement>('[data-fish]')!;
  const cords = [...stage.querySelectorAll<HTMLElement>('[data-cord]')];

  if (prefersReducedMotion()) {
    return {
      update(progress) {
        // Each depth lies over the one before it.
        parts.slice(1).forEach((part, i) => (part.style.opacity = String(between(progress, SINKS[i]![0] + 0.06, SINKS[i]![1] - 0.06))));
        fish.style.opacity = String(between(progress, 0.76, 0.84));
      },
      destroy() {},
    };
  }

  function tremble(cord: HTMLElement) {
    if (cord.getAnimations().length) return;
    cord.animate(
      [1.1, -0.8, 0.55, -0.35, 0.18, 0].map((lean) => ({ transform: `skewX(${lean}deg)` })).toSpliced(0, 0, { transform: 'none' }),
      { duration: 1000, easing: 'ease-out' },
    );
  }

  const withCursor = hasFinePointer();
  let last: number | null = null;
  const cross = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return void (last = null);
    const now = event.clientX;
    const before = last ?? now;
    last = now;
    for (const cord of cords) {
      const x = (parseFloat(cord.style.left) / 100) * stage.clientWidth;
      if (before < x !== now < x) tremble(cord);
    }
  };
  if (withCursor) addEventListener('pointermove', cross, { passive: true });

  let turn = 0;
  let moved = NaN;
  return {
    update(progress) {
      const depth = SINKS.reduce((sum, [from, to]) => sum + smooth(between(progress, from, to)), 0);
      depths.style.transform = `translateY(${-depth * 100}svh)`;

      // It comes to the line, thinks better of it, and leaves the way it came.
      const come = smooth(between(progress, 0.74, 0.87));
      const leave = smooth(between(progress, 0.89, 1));
      const facing = 1 - 2 * between(progress, 0.865, 0.895);
      fish.style.transform = `translate(${(1 - come + leave) * 60}vw, ${Math.sin(progress * 40) * 1.2}svh) scaleX(${facing})`;

      if (withCursor || !(Math.abs(progress - moved) < 1)) {
        moved = progress;
        return;
      }
      if (Math.abs(progress - moved) < EVERY || progress === 0 || progress === 1) return;
      moved = progress;
      tremble(cords[(turn++ * 4) % cords.length]!);
    },
    destroy: () => removeEventListener('pointermove', cross),
  };
}
