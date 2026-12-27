import type { Story } from './story.ts';

/**
 * Moves the page forward for as long as the button is held, by mouse, finger, Space or Enter.
 * Every way of letting go stops it, also outside the button or by leaving the page.
 */
export function holdToGlide(button: HTMLElement, story: Story, { speed, until }: { speed: number; until: number }) {
  let held = false;
  /** The key that started a hold, until it is let go. */
  let heldKey = '';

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
    if (event.repeat) return;
    heldKey = event.key;
    start();
  });
  button.addEventListener('keyup', (event) => isHoldKey(event) && stop());

  // The button may leave while its key is still down. The key must not scroll the page then.
  addEventListener('keydown', (event) => event.key === heldKey && event.repeat && event.preventDefault());
  addEventListener('keyup', (event) => event.key === heldKey && (heldKey = ''));

  addEventListener('pointerdown', (event) => !event.isPrimary && stop());
  addEventListener('blur', () => {
    heldKey = '';
    stop();
  });
  document.addEventListener('visibilitychange', () => document.hidden && stop());
}
