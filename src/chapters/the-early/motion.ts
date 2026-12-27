import type { Person } from '../../content/people.ts';
import { chapters } from '../../content/chapters.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion, Story } from '../../lib/story.ts';
import { createOverlay } from '../../people/overlay.ts';

export const theEarly = (story: Story) => (stage: HTMLElement): ChapterMotion => {
  const cards = [...stage.querySelectorAll<HTMLElement>('[data-person-link]')];
  const overlay = createOverlay(story);
  const still = prefersReducedMotion();

  cards.forEach((card) =>
    card.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      overlay.open(card.dataset.personLink as Person['slug'], card);
    }),
  );

  document.querySelector('[data-skip]')!.addEventListener('click', (event) => {
    event.preventDefault();
    story.jumpTo(chapters.find((chapter) => chapter.id === '0615')!.startMinute, 'instant');
    cards[0]!.focus({ preventScroll: true });
  });

  return {
    // Timed, not tied to the scroll, because links to 06:15 land on the first moment of the chapter.
    enter() {
      cards.forEach((card, i) =>
        card.parentElement!.animate(
          still ? { opacity: [0, 1] } : { opacity: [0, 1], translate: ['0 3svh', '0 0'] },
          { duration: 500, delay: i * 70, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' },
        ),
      );
    },
    update(progress) {
      if (still) return;
      cards.forEach((card, i) => {
        card.parentElement!.style.transform = `translateY(${(0.5 - progress) * (i % 2 ? 7 : 2)}svh)`;
      });
    },
    destroy() {},
  };
};
