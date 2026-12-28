import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { slabAt, statueAt, STATUES } from './walk.ts';

/** Walks the reader over the bridge, into the picture. */
export function theBridge(stage: HTMLElement): ChapterMotion {
  const walk = stage.querySelector<HTMLElement>('[data-walk]')!;
  const statues = [...stage.querySelectorAll<HTMLElement>('[data-statue]')];
  const slabs = [...stage.querySelectorAll<HTMLElement>('[data-slab]')];
  const still = prefersReducedMotion();

  const put = (element: HTMLElement, { size, shown }: { size: number; shown: number }) => {
    element.style.transform = `scale(${size})`;
    element.style.opacity = String(shown);
    element.style.visibility = shown ? '' : 'hidden';
  };
  function draw(progress: number) {
    statues.forEach((statue, i) => put(statue, statueAt(i, progress)));
    slabs.forEach((slab, i) => put(slab, slabAt(i, progress)));
  }

  return {
    update(progress) {
      if (!still) return draw(progress);
      const { moment, shown } = stills(progress, STATUES);
      walk.style.opacity = String(shown);
      draw(moment / (STATUES - 1));
    },
    destroy() {},
  };
}
