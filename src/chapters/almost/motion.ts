import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { clawAt } from './claw.ts';

/** What readers see who asked for less motion: before, held, lost. */
const MOMENTS = [0.1, 0.6, 1];

/** A claw machine that almost gives something away. */
export function almost(stage: HTMLElement): ChapterMotion {
  const prize = stage.querySelector<HTMLElement>('[data-prize]')!;
  const cat = stage.querySelector<HTMLElement>('[data-cat]')!;
  const claw = stage.querySelector<SVGElement>('[data-claw]')!;
  const fingers = [...stage.querySelectorAll<SVGElement>('[data-finger]')];
  const still = prefersReducedMotion();

  function draw(progress: number) {
    const now = clawAt(progress);
    // One step is as high as the box around both.
    const step = prize.clientHeight;
    const lean = now.held && !still ? Math.sin(progress * 60) * 3 : progress > 0.7 ? 14 * clamp((progress - 0.7) / 0.09) : 0;
    cat.style.transform = `translate(${now.cat.x * step}px, ${now.cat.y * step}px) rotate(${lean}deg)`;
    claw.style.transform = `translate(${now.claw.x * step}px, ${now.claw.y * step}px)`;
    fingers.forEach((finger, i) => (finger.style.transform = `rotate(${(i ? -1 : 1) * (1 - now.grip) * 24}deg)`));
  }

  return {
    update(progress) {
      if (!still) return draw(progress);
      const { moment, shown } = stills(progress, MOMENTS.length);
      prize.style.opacity = String(shown);
      draw(MOMENTS[moment]!);
    },
    destroy() {},
  };
}
