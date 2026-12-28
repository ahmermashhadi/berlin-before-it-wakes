import gsap from 'gsap';
import { clamp } from '../../lib/clock.ts';
import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const between = (progress: number, from: number, to: number) => clamp((progress - from) / (to - from));

/** Carries the reader over the water: one shore gets smaller, the other larger, and in the middle the light turns. */
export function theCrossing(stage: HTMLElement): ChapterMotion {
  const part = (name: string) => stage.querySelector<HTMLElement>(`[data-${name}]`)!;
  const [behind, ahead, lit, after, rail, dim] = [part('behind'), part('ahead'), part('ahead-lit'), part('after'), part('rail'), part('dim')];
  const [nightGround, dayGround] = [part('wash="night"'), part('wash="day"')];
  const dusk = part('dusk');
  const gulls = [...stage.querySelectorAll<SVGElement>('[data-gull]')];
  const still = prefersReducedMotion();
  /** Across the screen in its width, and as large as this. The horizon stays where it is. */
  const put = (shore: HTMLElement, x: number, size: number) => (shore.style.transform = `translateX(${x}vw) scale(${size})`);

  let stopCursor = () => {};
  if (hasFinePointer() && !still) {
    const near = gulls[0]!;
    const x = gsap.quickTo(near, 'x', { duration: 1, ease: 'power2' });
    const y = gsap.quickTo(near, 'y', { duration: 1, ease: 'power2' });
    const follow = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return;
      // Beside the cursor, not under it.
      x(event.clientX - near.clientWidth * 0.2 - innerWidth * 0.62);
      y(Math.min(event.clientY, innerHeight * 0.6) - near.clientHeight * 1.2 - innerHeight * 0.24);
    };
    addEventListener('pointermove', follow, { passive: true });
    stopCursor = () => removeEventListener('pointermove', follow);
  }

  if (still) {
    put(behind, -8, 0.85);
    put(ahead, 6, 0.9);
  }

  return {
    update(progress) {
      const night = between(progress, 0.4, 0.62);
      after.style.opacity = String(night);
      dim.style.opacity = String(night);
      lit.style.opacity = String(between(progress, 0.46, 0.72));
      // Between day and night the sky is neither, but its own color.
      dusk.style.opacity = String(Math.sin(Math.PI * between(progress, 0.3, 0.74)) * 0.9);
      const turned = between(progress, 0.44, 0.56);
      nightGround.style.opacity = String(turned);
      dayGround.style.opacity = String(1 - turned);
      stage.dataset.light = turned > 0.5 ? 'night' : 'day';

      if (still) {
        behind.style.opacity = String(1 - between(progress, 0.28, 0.38));
        ahead.style.opacity = String(between(progress, 0.62, 0.72));
        return;
      }
      // Slow far away and fast close by, as from a real boat.
      const left = (1 - progress) ** 2.2;
      const near = progress ** 2.2;
      put(behind, mix(-34, -6, left), mix(0.22, 1, left));
      put(ahead, mix(36, 4, near), mix(0.14, 1, near));
      behind.style.opacity = String(mix(1, 0.4, night));
      rail.style.transform = `translateY(${Math.sin(progress * 14) * 0.6}svh)`;
      gulls.slice(1).forEach((gull, i) => (gull.style.transform = `translate(${(0.5 - progress) * (i ? 30 : -46)}vw, ${Math.sin(progress * 9 + i * 2) * 3}svh)`));
    },
    destroy: () => stopCursor(),
  };
}
