import type { Person } from '../../content/people.ts';
import { clamp } from '../../lib/clock.ts';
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

  return {
    update(progress) {
      cards.forEach((card, i) => {
        const shown = clamp((progress - 0.02 - i * 0.05) / 0.12);
        const item = card.parentElement!;
        item.style.opacity = String(shown);
        if (!still) item.style.transform = `translateY(${(1 - shown) * 12 + (0.5 - progress) * (i % 2 ? 7 : 2)}svh)`;
      });
    },
    destroy() {},
  };
};
