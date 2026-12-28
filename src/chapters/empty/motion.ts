import gsap from 'gsap';
import { clamp } from '../../lib/clock.ts';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import { parallax } from '../../lib/parallax.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** Windows this close to the cursor light up, in pixels. */
const REACH = 160;

export function emptyStreet(stage: HTMLElement): ChapterMotion {
  const street = stage.querySelector<HTMLElement>('[data-street]')!;
  const opening = stage.querySelector<HTMLElement>('[data-opening]');
  const now = stage.querySelector<HTMLElement>('[data-now]');
  const windows = [...stage.querySelectorAll<HTMLElement>('[data-window]')];
  const move = parallax(stage);
  const withCursor = hasFinePointer() && !prefersReducedMotion();
  // Without a cursor, windows come on one by one in an order that looks unplanned.
  const order = windows.map((_, i) => (i * 17 + 5) % windows.length);

  let stopCursor = () => {};
  if (withCursor) {
    const glow = stage.querySelector<HTMLElement>('[data-glow]')!;
    const x = gsap.quickTo(glow, 'x', { duration: 0.5, ease: 'power3' });
    const y = gsap.quickTo(glow, 'y', { duration: 0.5, ease: 'power3' });
    const follow = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return;
      if (glow.dataset.on !== 'true') {
        gsap.set(glow, { x: event.clientX, y: event.clientY });
        glow.dataset.on = 'true';
      }
      x(event.clientX);
      y(event.clientY);
      const near = windows.map((pane) => {
        const box = pane.getBoundingClientRect();
        return Math.hypot(box.x + box.width / 2 - event.clientX, box.y + box.height / 2 - event.clientY) < REACH;
      });
      windows.forEach((pane, i) => (pane.dataset.lit = String(near[i] || 'always' in pane.dataset)));
    };
    addEventListener('pointermove', follow, { passive: true });
    stopCursor = () => removeEventListener('pointermove', follow);
  }

  const until = stage.querySelector<HTMLElement>('[data-until]');
  const layers = [...street.querySelectorAll('img')].map((image) => image.decode().catch(() => {}));
  if (until) void Promise.all(layers).then(() => until.remove());

  move(0);
  return {
    update(progress) {
      if (!opening) return; // The street has returned: it stands as it did at the very start.
      opening.style.opacity = String(1 - clamp((progress - 0.08) / 0.16));
      // Once it cannot be seen, it cannot be clicked or reached by keyboard either.
      if (now) now.style.visibility = progress < 0.24 ? '' : 'hidden';
      move(progress);
      if (withCursor) return;
      const lit = Math.floor(clamp((progress - 0.35) / 0.6) * 12);
      windows.forEach((pane, i) => (pane.dataset.lit = String(order[i]! < lit)));
    },
    destroy: () => stopCursor(),
  };
}
