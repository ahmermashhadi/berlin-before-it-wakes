import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The first sheet comes and the last one lies at these shares of the chapter. Each takes this long. */
const FROM = 0.05;
const TO = 0.83;
const EACH = 0.06;

/** Covers a roof. As in real life the lowest row comes first, or the rain would run in. */
export function zinc(stage: HTMLElement): ChapterMotion {
  const sheets = [...stage.querySelectorAll<HTMLElement>('[data-sheet]')];
  const skies = [...stage.querySelectorAll<HTMLElement>('[data-reflection]')];
  const roofer = stage.querySelector<HTMLElement>('[data-roofer]')!;
  const still = prefersReducedMotion();
  const every = (TO - EACH - FROM) / (sheets.length - 1);

  return {
    update(progress) {
      const sky = String(clamp((progress - 0.1) / 0.8));
      skies.forEach((layer) => (layer.style.opacity = sky));
      if (still) {
        const { moment, shown } = stills(progress, 3);
        sheets.forEach((sheet, i) => (sheet.style.opacity = String(sheets.length - 1 - i < moment * 9 ? (moment === 1 ? shown : 1) : 0)));
        return;
      }
      sheets.forEach((sheet, i) => {
        const turn = sheets.length - 1 - i;
        const down = clamp((progress - FROM - turn * every) / EACH);
        const left = (1 - down) ** 2;
        sheet.style.opacity = String(clamp(down * 5));
        sheet.style.transform = down === 1 ? 'none' : `translateY(${-left * 110}%) rotate(${left * (turn % 2 ? 3 : -3)}deg)`;
      });
      // One stroke of the hammer for each sheet.
      const beat = clamp((progress - FROM) / (TO - FROM)) * sheets.length;
      roofer.style.transform = `translateY(${-progress * 14}svh) rotate(${beat < sheets.length ? Math.sin(beat * Math.PI * 2) * 1.6 : 0}deg)`;
    },
    destroy() {},
  };
}
