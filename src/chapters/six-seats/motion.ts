import gsap from 'gsap';
import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The scroll parts the cloth between these shares of the chapter. */
const FROM = 0.2;
const TO = 0.52;
/** Pushed aside, a strip is this much of its own width, and the strips lie this close together. In shares of the screen. */
const THIN = 0.35;
const FOLD = 0.052;
/** A hand moves the strips this close to it, and at most this far. In shares of the screen. */
const REACH = 0.17;
const PUSH = 0.075;

/** A cloth of six strips hangs in the door. The scroll parts it, and so does a hand. */
export function sixSeats(stage: HTMLElement): ChapterMotion {
  const curtain = stage.querySelector<HTMLElement>('[data-curtain]')!;
  if (prefersReducedMotion())
    return {
      update: (progress) => void (curtain.style.opacity = String(1 - clamp((progress - 0.25) / 0.2))),
      destroy() {},
    };

  const strips = [...stage.querySelectorAll<HTMLElement>('[data-cloth]')].map((element, i, all) => {
    const middle = (i + 0.5) / all.length;
    const left = i < all.length / 2;
    const away = { x: 0 };
    return { element, middle, away, folded: left ? 0.03 + i * FOLD : 0.97 - (all.length - 1 - i) * FOLD, push: gsap.quickTo(away, 'x', { duration: 0.7, ease: 'power3', onUpdate: draw }) };
  });
  let open = 0;

  function draw() {
    const width = stage.clientWidth;
    for (const { element, middle, away, folded } of strips) {
      const x = (folded - middle) * open + away.x * (1 - open);
      element.style.transform = `translateX(${x * width}px) skewX(${-away.x * 60 * (1 - open)}deg) scaleX(${1 - (1 - THIN) * open})`;
    }
  }

  function touch(x: number, y: number) {
    if (stage.dataset.visible !== 'true') return;
    const { width, height } = curtain.getBoundingClientRect();
    for (const { middle, push } of strips) {
      const from = middle - x / width;
      push(y < height && Math.abs(from) < REACH ? (from < 0 ? -1 : 1) * (1 - Math.abs(from) / REACH) * PUSH : 0);
    }
  }
  const rest = () => strips.forEach(({ push }) => push(0));
  const pointer = (event: PointerEvent) => event.pointerType !== 'touch' && touch(event.clientX, event.clientY);
  // Fingers come as touches, because a page that scrolls ends their pointer events.
  const finger = (event: TouchEvent) => touch(event.touches[0]!.clientX, event.touches[0]!.clientY);
  addEventListener('pointermove', pointer, { passive: true });
  addEventListener('touchmove', finger, { passive: true });
  addEventListener('touchend', rest, { passive: true });

  return {
    leave: rest,
    update(progress) {
      const share = clamp((progress - FROM) / (TO - FROM));
      open = share * share * (3 - 2 * share);
      draw();
    },
    destroy() {
      removeEventListener('pointermove', pointer);
      removeEventListener('touchmove', finger);
      removeEventListener('touchend', rest);
    },
  };
}
