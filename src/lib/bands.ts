/** How much more room a band takes while the cursor is on it. */
const WIDER = 1.45;

/** Where each city's band begins and how much it takes, in shares of the screen. */
export function bandsFor(count: number, active = -1): { at: number; size: number }[] {
  const weights = Array.from({ length: count }, (_, i) => (i === active ? WIDER : 1));
  const all = weights.reduce((sum, weight) => sum + weight, 0);
  let at = 0;
  return weights.map((weight) => {
    const band = { at, size: weight / all };
    at += band.size;
    return band;
  });
}

/** The part of the page that is on the screen, for a page of the height `tall`. */
export const inView = (tall: number, scrolled: number, screen: number): { at: number; size: number } => ({ at: scrolled / tall, size: screen / tall });
