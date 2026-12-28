import gsap from 'gsap';
import { clamp } from '../../lib/clock.ts';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { type Point, puppetAt } from './puppet.ts';

/** The strings pull between these shares of the chapter. */
const FROM = 0.08;
const TO = 0.42;
/** Above the picture, where somebody holds the strings. */
const HOLD = -760;
/** What readers see who asked for less motion: a heap, standing, waving. */
const MOMENTS = [0.02, 0.45, 0.62];

/** A puppet gets up from the floor, and then follows the reader. */
export function strings(stage: HTMLElement): ChapterMotion {
  const puppet = stage.querySelector<SVGElement>('[data-puppet]')!;
  const part = (name: string) => [...stage.querySelectorAll<SVGElement>(`[data-part="${name}"]`)];
  const [thighs, shins, uppers, fores] = [part('thigh'), part('shin'), part('upper'), part('fore')];
  const [torso, head] = [part('torso')[0]!, part('head')[0]!];
  const cords = [...stage.querySelectorAll<SVGElement>('[data-cord]')];
  const still = prefersReducedMotion();
  /** `held` is 1 while the cursor leads, and 0 while the scroll does. */
  const reader = { lean: 0, lift: 0, held: 0 };
  let shown = 0;

  const put = (element: SVGElement, { x, y, angle }: Point & { angle: number }) => element.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
  function draw(progress: number) {
    const share = clamp((progress - FROM) / (TO - FROM));
    const up = share * share * (3 - 2 * share);
    const sway = Math.sin((progress - TO) * 15) * share;
    const now = puppetAt(up, sway * (1 - reader.held) + reader.lean * reader.held, 0.75 * (1 - reader.held) + reader.lift * reader.held);
    // Limbs hang from their point, the body and the head stand on theirs.
    now.legs.forEach(({ thigh, shin }, i) => {
      put(thighs[i]!, { ...thigh, angle: -thigh.angle });
      put(shins[i]!, { ...shin, angle: -shin.angle });
    });
    now.arms.forEach(({ upper, fore }, i) => {
      put(uppers[i]!, { ...upper, angle: -upper.angle });
      put(fores[i]!, { ...fore, angle: -fore.angle });
    });
    put(torso, now.torso);
    put(head, now.head);
    const tied = [now.head, ...now.hands, ...now.knees];
    cords.forEach((cord, i) => {
      const { x, y } = tied[i]!;
      const from = [0, -70, 70, -35, 35][i]! + x * 0.4;
      cord.setAttribute('transform', `translate(${from} ${HOLD}) rotate(${(-Math.atan2(x - from, y - HOLD) * 180) / Math.PI}) scale(1 ${Math.hypot(x - from, y - HOLD)})`);
    });
  }

  const ask = () => draw(shown);
  const to = { lean: gsap.quickTo(reader, 'lean', { duration: 0.8, ease: 'power3' }), lift: gsap.quickTo(reader, 'lift', { duration: 0.8, ease: 'power3' }), held: gsap.quickTo(reader, 'held', { duration: 0.6, ease: 'power2', onUpdate: ask }) };
  const follow = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return;
    const { left, width } = puppet.getBoundingClientRect();
    to.lean(clamp((event.clientX - left - width / 2) / (width * 0.45), -1, 1));
    to.lift(clamp(1.1 - event.clientY / stage.clientHeight));
    to.held(1 + Math.random() * 1e-6); // A new number, so it keeps drawing while the others move.
  };
  if (hasFinePointer() && !still) addEventListener('pointermove', follow, { passive: true });

  return {
    leave: () => {
      gsap.killTweensOf(reader);
      reader.held = 0;
    },
    update(progress) {
      shown = progress;
      if (!still) return ask();
      const { moment, shown: seen } = stills(progress, MOMENTS.length);
      puppet.style.opacity = String(seen);
      draw(MOMENTS[moment]!);
    },
    destroy: () => removeEventListener('pointermove', follow),
  };
}
