import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { holdToGlide } from '../../lib/hold.ts';
import type { ChapterMotion, Story } from '../../lib/story.ts';

/** The glass is full after this much of the chapter. Holding goes no further. */
const FULL = 0.7;
/** At this size the tea covers any screen. */
const CLOSE = 14;

/** Tea falls from high up into a glass. Then the view sinks into it, and its gold leads to the sunrise. */
export const chai = (story: Story, { start, screens }: { start: number; screens: number }) => (stage: HTMLElement): ChapterMotion => {
  const part = (name: string) => stage.querySelector<HTMLElement>(`[data-${name}]`)!;
  const pour = part('pour');
  if (prefersReducedMotion()) {
    return {
      update: (progress) => void (pour.style.opacity = String(clamp((progress - 0.12) / 0.2))),
      destroy() {},
    };
  }

  const zoom = part('zoom');
  const stream = part('stream');
  const level = part('level');
  const gold = part('gold');
  const hold = part('hold');
  const steam = [...stage.querySelectorAll<HTMLElement>('[data-steam]')];
  holdToGlide(hold, story, { speed: 0.5, until: start + FULL * screens });

  return {
    update(progress) {
      stream.style.transform = `scaleY(${clamp((progress - 0.08) / 0.42)})`;
      stream.style.opacity = String(1 - clamp((progress - FULL) / 0.04));
      const full = clamp((progress - 0.3) / 0.4);
      level.style.transform = `translateY(${(1 - full) * 101}%)`;
      steam.forEach((cloud, i) => {
        const rise = (progress * 5 + i / 3) % 1;
        cloud.style.transform = `translateY(${40 - rise * 90}%) scale(${0.7 + rise * 0.6})`;
        cloud.style.opacity = String(full * Math.sin(rise * Math.PI));
      });
      // Multiplied step by step, so the view sinks in at an even speed.
      zoom.style.transform = `scale(${CLOSE ** clamp((progress - 0.72) / 0.2)})`;
      gold.style.opacity = String(clamp((progress - 0.82) / 0.1));
      hold.inert = progress >= FULL;
    },
    destroy() {},
  };
};
