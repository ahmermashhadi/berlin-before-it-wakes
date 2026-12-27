import type { ChapterMotion } from '../../lib/story.ts';

/** When the lit windows go dark, one by one. */
const DARK = [0.24, 0.42, 0.62, 0.8];
/** The order looks unplanned. */
const ORDER = [2, 0, 3, 1];

/** The street from the beginning. Its last lit windows go dark. */
export function lightsOut(stage: HTMLElement): ChapterMotion {
  const lit = [...stage.querySelectorAll<HTMLElement>('[data-always]')];
  return {
    update(progress) {
      ORDER.forEach((pane, i) => (lit[pane]!.dataset.lit = String(progress < DARK[i]!)));
    },
    destroy() {},
  };
}
