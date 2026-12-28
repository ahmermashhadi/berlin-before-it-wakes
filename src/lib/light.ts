import type { City, Turn } from '../content/types.ts';
import { clamp, minuteAt } from './clock.ts';
import type { Story } from './story.ts';

/** The light a story opens in: the one its first turn ends. */
export const beginsBy = (turns: Turn[]): 'day' | 'night' => (turns[0]?.into === 'night' ? 'day' : 'night');

/** 0 at night, 1 by day, and between the two only while the light turns. */
export function dayAt(minute: number, turns: Turn[]): number {
  let day = Number(beginsBy(turns) === 'day');
  for (const { from, to, into } of turns) {
    if (minute < from) break;
    const turned = clamp((minute - from) / (to - from));
    day = into === 'day' ? turned : 1 - turned;
  }
  return day;
}

/** Keeps the clock and its shade readable: light on dark at night, dark on light by day. */
export function startLight(story: Story, { chapters, turns }: City) {
  const night = document.querySelectorAll<HTMLElement>('[data-ink="light"], [data-level="light"], [data-shade="night"]');
  const day = document.querySelectorAll<HTMLElement>('[data-ink="dark"], [data-level="dark"], [data-shade="day"]');
  let shown = NaN;

  story.onPosition((position) => {
    const now = dayAt(minuteAt(position, chapters), turns);
    if (now === shown) return;
    shown = now;
    night.forEach((element) => (element.style.opacity = String(1 - now)));
    day.forEach((element) => (element.style.opacity = String(now)));
  });
}
