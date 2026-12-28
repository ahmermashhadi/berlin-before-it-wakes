import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { cellsNear } from './fog.ts';

const REACH = 1.15;
/** A wiped place stays clear for a moment, then fogs again. In milliseconds. */
const CLEAR = 900;
const FOGGING = 5200;

/** A fogged window that the reader can wipe. Scrolling clears it too, from the middle outwards. */
export function soup(stage: HTMLElement): ChapterMotion {
  const glass = stage.querySelector<HTMLElement>('[data-glass]')!;
  const patches = [...stage.querySelectorAll<HTMLElement>('[data-fog]')];

  if (prefersReducedMotion())
    return {
      update: (progress) => void (glass.style.opacity = String(1 - clamp((progress - 0.3) / 0.25))),
      destroy() {},
    };

  const upright = matchMedia('(orientation: portrait)');
  const grid = (): [number, number] => (upright.matches ? [7, 12] : [12, 7]);
  const wiped = patches.map(() => -Infinity);
  let shown = 0;
  let frame = 0;
  let last: { x: number; y: number } | null = null;

  function draw() {
    frame = 0;
    const [columns, rows] = grid();
    const now = performance.now();
    let fogging = false;
    patches.forEach((patch, i) => {
      const x = ((i % columns) + 0.5) / columns - 0.5;
      const y = (Math.floor(i / columns) + 0.5) / rows - 0.5;
      const byScroll = 1 - clamp((shown - 0.26 - Math.hypot(x, y) * 0.5) / 0.14);
      const byHand = clamp((now - wiped[i]! - CLEAR) / FOGGING);
      if (byHand < 1) fogging = true;
      patch.style.opacity = String(Math.min(byScroll, byHand));
    });
    if (fogging && stage.dataset.visible === 'true') frame = requestAnimationFrame(draw);
  }
  const ask = () => (frame ||= requestAnimationFrame(draw));

  function wipe(clientX: number, clientY: number) {
    const { width, height } = glass.getBoundingClientRect();
    const [columns, rows] = grid();
    const to = { x: clientX / width, y: clientY / height };
    const from = last ?? to;
    last = to;
    // A quick hand is seen in a few places only. The glass is wet along the whole way.
    const steps = Math.max(1, Math.ceil(Math.hypot((to.x - from.x) * columns, (to.y - from.y) * rows) * 2));
    const now = performance.now();
    for (let i = 1; i <= steps; i++) for (const cell of cellsNear(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, columns, rows, REACH)) wiped[cell] = now;
    draw();
  }

  const seen = () => stage.dataset.visible === 'true';
  const pointer = (event: PointerEvent) => {
    if (event.pointerType !== 'touch' && seen()) wipe(event.clientX, event.clientY);
  };
  // Fingers come as touches, because a page that scrolls ends their pointer events. Passive, so it still scrolls.
  const touch = (event: TouchEvent) => {
    if (seen()) wipe(event.touches[0]!.clientX, event.touches[0]!.clientY);
  };
  const lift = () => (last = null);
  addEventListener('pointermove', pointer, { passive: true });
  addEventListener('touchmove', touch, { passive: true });
  addEventListener('touchstart', lift, { passive: true });
  upright.addEventListener('change', ask);

  return {
    enter: () => {
      lift();
      ask();
    },
    leave: lift,
    update(progress) {
      shown = progress;
      draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', pointer);
      removeEventListener('touchmove', touch);
      removeEventListener('touchstart', lift);
      upright.removeEventListener('change', ask);
    },
  };
}
