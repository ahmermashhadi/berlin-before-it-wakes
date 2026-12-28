import gsap from 'gsap';
import { clamp } from '../../lib/clock.ts';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { FLYERS, HANDS } from './flyers.ts';

/** For each kite: where it flies (in shares of the screen), how far it leans and how fast it follows. */
const KITES = [
  { x: 0.13, y: 0.34, reach: 0.05, pace: 5 },
  { x: 0.36, y: 0.22, reach: 0.09, pace: 2.6 },
  { x: 0.56, y: 0.42, reach: 0.06, pace: 4 },
  { x: 0.74, y: 0.2, reach: 0.11, pace: 1.8 },
  { x: 0.88, y: 0.36, reach: 0.07, pace: 3.2 },
];

const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function theField(stage: HTMLElement): ChapterMotion {
  const ground = stage.querySelector<HTMLElement>('[data-ground]')!;
  const kites = [...stage.querySelectorAll<HTMLElement>('[data-kite]')];
  const strings = [...stage.querySelectorAll<HTMLElement>('[data-string]')];
  const still = prefersReducedMotion();
  const withCursor = hasFinePointer() && !still;
  /** From -0.5 to 0.5, across the screen and down. */
  const cursor = { x: 0, y: 0 };
  const lean = KITES.map(() => ({ x: 0, y: 0 }));
  let size = { width: 0, height: 0, field: { width: 0, height: 0 }, kites: [] as number[] };
  let progress = 0;

  function draw() {
    const { width, height, field } = size;
    if (!width) return;
    KITES.forEach((kite, i) => {
      const risen = still ? 1 : 0.25 + 0.75 * easeOut(clamp((progress - i * 0.05) / 0.4));
      const drift = still ? 0 : Math.sin(progress * 9 + i * 2);
      const hand = { x: width / 2 + (FLYERS[i]! - 0.5) * field.width, y: height / 2 + (HANDS - 0.5) * field.height };
      const x = hand.x + (kite.x * width - hand.x) * risen + (drift * 0.012 + lean[i]!.x * kite.reach * 2) * width;
      const y = hand.y + (kite.y * height - hand.y) * risen + (drift * 0.015 + lean[i]!.y * kite.reach) * height;
      const half = size.kites[i]! / 2;
      kites[i]!.style.transform = `translate(${x - half}px, ${y - half}px) rotate(${lean[i]!.x * 34 + drift * 4}deg)`;
      strings[i]!.style.transform = `translate(${hand.x}px, ${hand.y}px) rotate(${Math.atan2(y - hand.y, x - hand.x)}rad) scaleX(${Math.hypot(x - hand.x, y - hand.y) / 100})`;
    });
  }

  const point = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    cursor.x = event.clientX / innerWidth - 0.5;
    cursor.y = event.clientY / innerHeight - 0.5;
  };
  const follow = (_: number, elapsed: number) => {
    let moved = false;
    KITES.forEach(({ pace }, i) => {
      const share = 1 - Math.exp((-pace * Math.min(elapsed, 100)) / 1000);
      for (const axis of ['x', 'y'] as const) {
        const step = (cursor[axis] - lean[i]![axis]) * share;
        if (Math.abs(step) < 0.00001) continue;
        lean[i]![axis] += step;
        moved = true;
      }
    });
    if (moved) draw();
  };
  const forget = () => {
    cursor.x = 0;
    cursor.y = 0;
  };
  // Also while other chapters show, so the kites know where the cursor is when theirs begins.
  if (withCursor) {
    addEventListener('pointermove', point, { passive: true });
    document.documentElement.addEventListener('pointerleave', forget);
  }

  // Also runs when the scene appears.
  const sizes = new ResizeObserver(() => {
    if (!stage.offsetWidth) return;
    size = { width: stage.offsetWidth, height: stage.offsetHeight, field: { width: ground.offsetWidth, height: ground.offsetHeight }, kites: kites.map((kite) => kite.offsetWidth) };
    draw();
  });
  sizes.observe(stage);

  return {
    enter() {
      if (!withCursor) return;
      lean.forEach((own) => Object.assign(own, cursor));
      draw();
      gsap.ticker.add(follow);
    },
    leave: () => gsap.ticker.remove(follow),
    update(now) {
      progress = now;
      draw();
    },
    destroy() {
      gsap.ticker.remove(follow);
      removeEventListener('pointermove', point);
      document.documentElement.removeEventListener('pointerleave', forget);
      sizes.disconnect();
    },
  };
}
