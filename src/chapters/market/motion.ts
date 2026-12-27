import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { observeVideos } from '../../lib/video.ts';

export function market(stage: HTMLElement): ChapterMotion {
  const items = [...stage.querySelectorAll<HTMLElement>('[data-item]')].map((item) => ({ item, depth: Number(item.dataset.depth) }));
  // With reduced motion the pictures still pass by, but all together, like an ordinary page.
  const still = prefersReducedMotion();
  let stopVideos = () => {};

  const arrivals = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach(({ target }, i) => {
        (target as HTMLElement).style.setProperty('--wait', `${i * 60}ms`);
        (target as HTMLElement).dataset.seen = 'true';
        arrivals.unobserve(target);
      });
  });
  items.forEach(({ item }) => arrivals.observe(item));

  return {
    enter: () => void (stopVideos = observeVideos(stage)),
    leave: () => stopVideos(),
    update(progress) {
      for (const { item, depth } of items) item.style.transform = `translateY(${-progress * (95 + (still ? 0.65 : depth) * 55)}svh)`;
    },
    destroy() {
      stopVideos();
      arrivals.disconnect();
    },
  };
}
