import type { ChapterMotion } from '../../lib/story.ts';
import { keyAt } from './tune.ts';

/** The scroll plays the lesson, and a cursor or a finger can play along. */
export function secondFloor(stage: HTMLElement): ChapterMotion {
  const keyboard = stage.querySelector<HTMLElement>('[data-keyboard]')!;
  const keys = [...stage.querySelectorAll<HTMLElement>('[data-key]')];
  let played: number | null = null;
  let touched: number | null = null;
  const draw = () => keys.forEach((key, i) => (key.dataset.down = String(i === played || i === touched)));

  const play = (event: PointerEvent) => {
    if (stage.dataset.visible !== 'true') return;
    const inside = event.clientY >= keyboard.offsetTop && event.clientY <= innerHeight;
    const now = inside ? Math.min(keys.length - 1, Math.max(0, Math.floor((event.clientX / stage.clientWidth) * keys.length))) : null;
    if (now === touched) return;
    touched = now;
    draw();
  };
  const move = (event: PointerEvent) => event.pointerType !== 'touch' && play(event);
  const lift = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return;
    touched = null;
    draw();
  };
  addEventListener('pointermove', move, { passive: true });
  stage.addEventListener('pointerdown', play, { passive: true });
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);

  return {
    update(progress) {
      const now = keyAt(progress);
      if (now === played && keys[0]!.dataset.down) return;
      played = now;
      draw();
    },
    destroy() {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', lift);
      removeEventListener('pointercancel', lift);
    },
  };
}
