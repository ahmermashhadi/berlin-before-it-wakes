import gsap from 'gsap';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** A swift turns away from a cursor that comes this close, in pixels, and by at most this much. */
const NEAR = 240;
const AWAY = 170;

/** Swifts draw their arcs over the roofs, and never let the cursor touch them. */
export function swifts(stage: HTMLElement): ChapterMotion {
  if (prefersReducedMotion()) return { update() {}, destroy() {} };
  const birds = [...stage.querySelectorAll<SVGElement>('[data-swift]')].map((bird) => {
    const flown = { x: 0, y: 0, turn: 0 };
    const away = { x: 0, y: 0 };
    const draw = () => (bird.style.transform = `translate(${flown.x + away.x}px, ${flown.y + away.y}px) rotate(${flown.turn}deg)`);
    const to = { x: gsap.quickTo(away, 'x', { duration: 0.7, ease: 'power3', onUpdate: draw }), y: gsap.quickTo(away, 'y', { duration: 0.7, ease: 'power3', onUpdate: draw }) };
    return { bird, flown, away, draw, to };
  });

  const flee = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return;
    for (const { bird, away, to } of birds) {
      const box = bird.getBoundingClientRect();
      // From where it would be without the cursor, or it would tremble at the edge of its fear.
      const x = box.x + box.width / 2 - away.x - event.clientX;
      const y = box.y + box.height / 2 - away.y - event.clientY;
      const far = Math.max(Math.hypot(x, y), 1);
      const fear = Math.max(0, 1 - far / NEAR) ** 0.5 * AWAY;
      to.x((x / far) * fear);
      to.y((y / far) * fear);
    }
  };
  if (hasFinePointer()) addEventListener('pointermove', flee, { passive: true });

  return {
    update(progress) {
      birds.forEach(({ flown, draw }, i) => {
        const angle = progress * (5 + i * 0.6) + i * 1.7;
        flown.x = (Math.sin(angle) * (0.16 - i * 0.015) - progress * 0.12) * innerWidth;
        flown.y = Math.cos(angle * 1.3) * 0.07 * innerHeight;
        flown.turn = Math.cos(angle) * 28;
        draw();
      });
    },
    destroy: () => removeEventListener('pointermove', flee),
  };
}
