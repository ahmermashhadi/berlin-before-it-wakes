import type { City } from '../content/types.ts';
import { chapterAt, formatMinute, positionAt } from './clock.ts';
import { prefersReducedMotion } from './env.ts';
import type { Story } from './story.ts';

/** The minute of a story that starts at `first`, at this moment in this time zone. */
export function minuteNow(date: Date, timeZone: string, first: number): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)!.value);
  const minute = read('hour') * 60 + read('minute');
  return minute < first ? minute + 24 * 60 : minute;
}

/** Runs now, and whenever a new minute begins. */
export function everyMinute(tell: () => void) {
  function wait() {
    setTimeout(() => {
      tell();
      wait();
    }, 60_000 - (Date.now() % 60_000));
  }
  tell();
  wait();
  // Browsers let the timers of hidden pages sleep.
  document.addEventListener('visibilitychange', () => document.hidden || tell());
}

/** Tells the time in the city under the opening title, and lets the reader start there. */
export function startNow(story: Story, { name, chapters, timeZone }: City) {
  const line = document.querySelector<HTMLElement>('[data-now]');
  if (!line) return;
  const text = line.querySelector<HTMLElement>('[data-now-text]')!;
  const minute = () => minuteNow(new Date(), timeZone, chapters[0]!.startMinute);
  const tell = () => (text.textContent = `It is ${formatMinute(minute())} in ${name}.`);

  everyMinute(tell);
  line.hidden = false;

  line.querySelector('button')!.addEventListener('click', (event) => {
    const byKeyboard = event.detail === 0;
    // Half a minute in, because the page scrolls in whole pixels and must not end up a minute early.
    const target = minute() + 0.5;
    story.jumpTo(target, byKeyboard || prefersReducedMotion() ? 'instant' : 'fade');
    if (byKeyboard) document.querySelector<HTMLElement>(`#title-${chapterAt(positionAt(target, chapters), chapters).chapter.id}`)!.focus({ preventScroll: true });
  });
}
