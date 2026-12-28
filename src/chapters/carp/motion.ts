import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { carpAt, flee } from './pond.ts';

/** Turns of the tub in a second, and over the whole chapter by scrolling. */
const SPEED = 0.045;
const SCROLLED = 0.8;

/** Carp circle in a tub, and flee from a hand. */
export function carp(stage: HTMLElement): ChapterMotion {
  const pond = stage.querySelector<HTMLElement>('[data-pond]')!;
  const all = [...stage.querySelectorAll<HTMLElement>('[data-carp]')].map((element) => ({ element, x: 0, y: 0 }));
  const still = prefersReducedMotion();
  let shown = 0;
  let swum = 0;
  let last = 0;
  let frame = 0;
  let hand: { x: number; y: number } | null = null;

  function draw(share = 1) {
    const half = pond.clientWidth / 2;
    const turn = still ? 0 : swum + shown * SCROLLED;
    all.forEach((one, i) => {
      const at = carpAt(i, turn);
      const away = hand ? flee(at, hand) : { x: 0, y: 0 };
      one.x += (away.x - one.x) * share;
      one.y += (away.y - one.y) * share;
      const wag = still ? 0 : Math.sin(turn * 70 + i * 2) * 5;
      one.element.style.transform = `translate(${(at.x + one.x) * half}px, ${(at.y + one.y) * half}px) rotate(${at.heading + wag}deg)`;
    });
  }
  function swim(now: number) {
    const passed = Math.min(50, now - last);
    last = now;
    swum += (passed / 1000) * SPEED;
    draw(1 - Math.exp(-passed / 160));
    frame = requestAnimationFrame(swim);
  }

  const reach = (x: number, y: number) => {
    if (stage.dataset.visible !== 'true') return;
    const { left, top, width } = pond.getBoundingClientRect();
    hand = { x: ((x - left) / width) * 2 - 1, y: ((y - top) / width) * 2 - 1 };
  };
  const pointer = (event: PointerEvent) => event.pointerType !== 'touch' && reach(event.clientX, event.clientY);
  // Fingers come as touches, because a page that scrolls ends their pointer events.
  const finger = (event: TouchEvent) => reach(event.touches[0]!.clientX, event.touches[0]!.clientY);
  const lift = () => (hand = null);
  if (!still) {
    addEventListener('pointermove', pointer, { passive: true });
    addEventListener('touchstart', finger, { passive: true });
    addEventListener('touchmove', finger, { passive: true });
    addEventListener('touchend', lift, { passive: true });
  }

  return {
    enter() {
      draw();
      if (still) return;
      last = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(swim);
    },
    leave() {
      cancelAnimationFrame(frame);
      lift();
    },
    update(progress) {
      shown = progress;
      if (still) draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', pointer);
      removeEventListener('touchstart', finger);
      removeEventListener('touchmove', finger);
      removeEventListener('touchend', lift);
    },
  };
}
