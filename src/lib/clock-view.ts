import type { City } from '../content/types.ts';
import { chapterAt, formatMinute, minuteAt } from './clock.ts';
import { prefersReducedMotion } from './env.ts';
import type { Story } from './story.ts';

export function startClock(story: Story, { chapters }: City) {
  const button = document.querySelector<HTMLButtonElement>('[data-clock]')!;
  const digits = [...button.querySelectorAll<HTMLElement>('[data-ink]')];
  const menu = document.querySelector<HTMLDialogElement>('[data-menu]')!;
  const steps = prefersReducedMotion();
  const levels = [...button.querySelectorAll<HTMLElement>('[data-level]')];
  let shown = '';

  story.onPosition((position) => {
    const { chapter } = chapterAt(position, chapters);
    if (levels[0] && levels[0].textContent !== chapter.level) levels.forEach((copy) => (copy.textContent = chapter.level!));
    const text = formatMinute(steps ? chapter.startMinute : minuteAt(position, chapters));
    if (text === shown) return;
    shown = text;
    digits.forEach((copy) => (copy.textContent = text));
  });

  // A click made with the keyboard has no pointer behind it, so event.detail is 0.
  const byKeyboard = (event: MouseEvent) => event.detail === 0;

  button.addEventListener('click', (event) => {
    menu.dataset.by = byKeyboard(event) ? 'keyboard' : 'pointer';
    story.pause();
    menu.showModal();
  });
  menu.addEventListener('close', () => story.resume());
  // The browser may keep this page for Back. It should not return with the menu open.
  addEventListener('pagehide', () => menu.close());
  menu.querySelector('[data-menu-close]')!.addEventListener('click', () => menu.close());
  menu.querySelectorAll<HTMLAnchorElement>('a[data-minute]').forEach((link) =>
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      menu.close();
      history.replaceState(history.state, '', link.hash);
      story.jumpTo(Number(link.dataset.minute), byKeyboard(event) || steps ? 'instant' : 'fade');
      if (byKeyboard(event)) document.querySelector<HTMLElement>(`#title-${link.hash.slice(1)}`)!.focus({ preventScroll: true });
    }),
  );
}
