import { clamp } from './clock.ts';
import type { ChapterMotion } from './story.ts';

/** How much of the chapter the sky takes to change. */
const LONG = 0.4;

/** The light comes slowly over a whole street, and the ground under the words changes at the share `at`, in one short moment. */
export const dawn = ({ at }: { at: number }) => (stage: HTMLElement): ChapterMotion => {
  const after = [...stage.querySelectorAll<HTMLElement>('[data-after]')];
  return {
    update(progress) {
      const light = String(clamp((progress - at) / LONG + 0.4));
      after.forEach((picture) => (picture.style.opacity = light));
      stage.dataset.light = progress > at ? 'day' : 'night';
    },
    destroy() {},
  };
};
