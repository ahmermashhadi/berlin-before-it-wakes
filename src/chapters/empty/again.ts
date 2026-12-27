import type { City } from '../../content/types.ts';
import type { Story } from '../../lib/story.ts';

/** Goes from the last street to the first. They are the same picture, so only the title seems to arrive. */
export function beginAgain(story: Story, { chapters }: City) {
  const link = document.querySelector<HTMLAnchorElement>('[data-again]')!;
  const opening = document.querySelector<HTMLElement>('[data-opening]')!;
  const title = opening.querySelector('h1')!;
  title.tabIndex = -1;

  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    history.replaceState(history.state, '', location.pathname);
    story.jumpTo(chapters[0]!.startMinute, 'instant');
    opening.animate([{ opacity: 0, offset: 0 }], { duration: 900, easing: 'ease-out' });
    if (event.detail === 0) title.focus({ preventScroll: true });
  });
}
