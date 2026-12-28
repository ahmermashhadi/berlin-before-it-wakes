import { hasFinePointer, prefersReducedMotion } from '../../lib/env.ts';
import { stills } from '../../lib/stills.ts';
import type { ChapterMotion } from '../../lib/story.ts';
import { crowd, LANE, LANES, walked } from './crowd.ts';

/** Umbrellas this close to the cursor step aside, in umbrella widths. */
const REACH = 1.7;
/** What readers see who asked for less motion: waiting, meeting, almost across. */
const MOMENTS = [0.04, 0.5, 0.74];

/** Two crowds cross one road and pass between each other. */
export function umbrellas(stage: HTMLElement): ChapterMotion {
  const layer = stage.querySelector<HTMLElement>('[data-crowd]')!;
  const people = crowd();
  const all = [...stage.querySelectorAll<HTMLElement>('[data-umbrella]')].map((element, i) => ({ element, dome: element.querySelector<SVGElement>('[data-dome]')!, walker: people[i]!, aside: false }));
  const still = prefersReducedMotion();
  let shown = 0;
  let cursor: { x: number; y: number } | null = null;

  function draw(progress: number) {
    const unit = stage.clientHeight / (LANES * LANE);
    const wide = stage.clientWidth / unit;
    for (const one of all) {
      const { x, y } = walked(one.walker, progress, wide);
      one.element.style.transform = `translate(${(x - 0.5) * unit}px, ${(y - 0.5) * unit}px)`;
      const [dx, dy] = cursor ? [x - cursor.x / unit, y - cursor.y / unit] : [REACH, 0];
      const away = Math.hypot(dx, dy);
      const aside = away < REACH;
      if (!aside && !one.aside) continue;
      one.aside = aside;
      const push = aside ? ((REACH - away) * 0.62 * unit) / Math.max(away, 0.01) : 0;
      one.dome.style.transform = aside ? `translate(${dx * push}px, ${dy * push}px)` : '';
    }
  }

  const follow = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || stage.dataset.visible !== 'true') return;
    cursor = { x: event.clientX, y: event.clientY };
    draw(shown);
  };
  const withCursor = hasFinePointer() && !still;
  if (withCursor) addEventListener('pointermove', follow, { passive: true });

  return {
    leave: () => (cursor = null),
    update(progress) {
      shown = progress;
      if (!still) return draw(progress);
      const { moment, shown: seen } = stills(progress, MOMENTS.length);
      layer.style.opacity = String(seen);
      draw(MOMENTS[moment]!);
    },
    destroy: () => removeEventListener('pointermove', follow),
  };
}
