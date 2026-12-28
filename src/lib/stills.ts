import { clamp } from './clock.ts';

/** How much of the chapter it takes to fade out before a change, and to fade in after it. */
const FADE = 0.05;

/** For reduced motion: cuts a chapter into still moments. `shown` is 0 at each change, so nobody sees a jump. */
export function stills(progress: number, moments: number): { moment: number; shown: number } {
  const moment = Math.min(moments - 1, Math.floor(progress * moments));
  const changes = Array.from({ length: moments - 1 }, (_, i) => (i + 1) / moments);
  return { moment, shown: clamp(Math.min(...changes.map((change) => Math.abs(progress - change))) / FADE) };
}
