import gsap from 'gsap';
import { clamp } from '../../lib/clock.ts';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** Where the light looks without a hand, in shares of the screen. */
const PATH = [[0.2, 0.34], [0.46, 0.24], [0.6, 0.42], [0.8, 0.3], [0.68, 0.46]] as const;

const along = (progress: number) => {
  const at = clamp((progress - 0.05) / 0.9) * (PATH.length - 1);
  const i = Math.min(PATH.length - 2, Math.floor(at));
  const share = (at - i) ** 2 * (3 - 2 * (at - i));
  const [from, to] = [PATH[i]!, PATH[i + 1]!];
  return { x: from[0] + (to[0] - from[0]) * share, y: from[1] + (to[1] - from[1]) * share };
};

/** A round light on a dark hall. The scroll moves it, until a cursor takes it over. */
export function theFlashlight(stage: HTMLElement): ChapterMotion {
  const beam = stage.querySelector<HTMLElement>('[data-beam]')!;
  const hall = stage.querySelector<HTMLElement>('[data-lit-hall]')!;
  const dark = stage.querySelector<HTMLElement>('[data-dark]')!;
  const still = prefersReducedMotion();
  const spot = { x: 0, y: 0 };
  let shown = 0;
  let held = false;

  /** The window moves over the lit hall, and the hall moves back by as much, so it stands still. */
  function draw() {
    const half = beam.offsetWidth / 2;
    const [left, top] = [spot.x - half, spot.y - half];
    beam.style.transform = `translate(${left}px, ${top}px)`;
    hall.style.transform = `translate(${dark.offsetLeft - left}px, ${dark.offsetTop - top}px)`;
  }
  const to = { x: gsap.quickTo(spot, 'x', { duration: 0.35, ease: 'power3', onUpdate: draw }), y: gsap.quickTo(spot, 'y', { duration: 0.35, ease: 'power3' }) };

  function look(progress: number) {
    const { x, y } = along(progress);
    gsap.killTweensOf(spot);
    spot.x = x * stage.clientWidth;
    spot.y = y * stage.clientHeight;
    draw();
  }

  const follow = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return;
    held = true;
    to.x(event.clientX, spot.x);
    to.y(event.clientY, spot.y);
  };
  if (hasFinePointer() && !still) addEventListener('pointermove', follow, { passive: true });

  // Also runs when the scene appears and when the screen changes.
  const sizes = new ResizeObserver(() => stage.clientWidth && !held && look(shown));
  sizes.observe(stage);

  return {
    leave: () => (held = false),
    update(progress) {
      if (still) {
        const { moment, shown: seen } = stills(progress, 2);
        beam.style.opacity = String(seen);
        look((shown = moment ? 0.72 : 0));
        return;
      }
      shown = progress;
      if (!held) look(progress);
    },
    destroy() {
      removeEventListener('pointermove', follow);
      sizes.disconnect();
    },
  };
}
