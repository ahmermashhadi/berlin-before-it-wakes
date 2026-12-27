import type { Story } from './story.ts';

/**
 * Moves the page forward for as long as the button is held, by mouse, finger, Space or Enter.
 * Every way of letting go stops it, also outside the button or by leaving the page.
 */
export function holdToGlide(button: HTMLElement, story: Story, { speed, until }: { speed: number; until: number }) {
  let held = false;

  const start = () => {
    held = true;
    button.dataset.held = 'true';
    story.glide(speed, until);
  };
  const stop = () => {
    if (!held) return;
    held = false;
    delete button.dataset.held;
    story.glide(0, until);
  };

  button.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    start();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) button.addEventListener(type, stop);
  button.addEventListener('contextmenu', (event) => event.preventDefault()); // A long press on a phone.

  const isHoldKey = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter';
  button.addEventListener('keydown', (event) => {
    if (!isHoldKey(event)) return;
    event.preventDefault();
    if (!event.repeat) start();
  });
  button.addEventListener('keyup', (event) => isHoldKey(event) && stop());

  addEventListener('pointerdown', (event) => !event.isPrimary && stop());
  addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => document.hidden && stop());
}
