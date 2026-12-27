import { clamp } from '../../lib/clock.ts';
import type { ChapterMotion } from '../../lib/story.ts';

export function sunrise(stage: HTMLElement): ChapterMotion {
  const day = stage.querySelector<HTMLElement>('[data-day]')!;
  const wash = (tone: 'night' | 'day') => stage.querySelector<HTMLElement>(`[data-wash="${tone}"]`)!;
  const nightWash = wash('night');
  const dayWash = wash('day');
  const lightInk = document.querySelectorAll<HTMLElement>('[data-ink="light"], [data-shade="night"]');
  const darkInk = document.querySelectorAll<HTMLElement>('[data-ink="dark"], [data-shade="day"]');

  return {
    update(progress) {
      day.style.opacity = String(progress);
      const turned = clamp((progress - 0.4) / 0.2);
      nightWash.style.opacity = String(1 - turned);
      dayWash.style.opacity = String(turned);
      // Quick, because light and dark digits cancel each other out halfway.
      const ink = clamp((progress - 0.485) / 0.03);
      lightInk.forEach((element) => (element.style.opacity = String(1 - ink)));
      darkInk.forEach((element) => (element.style.opacity = String(ink)));
    },
    destroy() {},
  };
}
