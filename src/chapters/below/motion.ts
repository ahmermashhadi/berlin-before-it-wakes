import { between, smooth } from '../../lib/ease.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The view rests in each layer, and sinks between these shares of the chapter. */
const SINKS = [[0.12, 0.28], [0.4, 0.56], [0.68, 0.8]] as const;
/** The train comes in between these, and stops. */
const ARRIVES = [0.77, 0.97] as const;

/** Goes through the pavement, a cellar and the pipes, down to the metro. */
export function below(stage: HTMLElement): ChapterMotion {
  const ground = stage.querySelector<HTMLElement>('[data-ground]')!;
  const train = stage.querySelector<HTMLElement>('[data-train]')!;
  const still = prefersReducedMotion();
  return {
    update(progress) {
      if (still) {
        const { moment, shown } = stills(progress, 4);
        ground.style.transform = `translateY(${-moment * 100}%)`;
        ground.style.opacity = String(shown);
        return;
      }
      const depth = SINKS.reduce((sum, [from, to]) => sum + smooth(between(progress, from, to)), 0);
      ground.style.transform = `translateY(${-depth * 100}%)`;
      // Fast at first, and slower until it stands, as trains do.
      const left = (1 - between(progress, ...ARRIVES)) ** 2;
      train.style.transform = `translateX(${left * 95 - 10}%)`;
    },
    destroy() {},
  };
}
