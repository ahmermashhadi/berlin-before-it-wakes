import { clamp } from '../../lib/clock.ts';

type Spot = { x: number; y: number };

const smooth = (share: number) => share * share * (3 - 2 * share);
const between = (progress: number, from: number, to: number) => smooth(clamp((progress - from) / (to - from)));

/** The cat is held from the first until the second. */
const GRIP = 0.42;
const SLIP = 0.7;
const FALL = 0.09;

/**
 * Where the claw and the cat are. The cat starts at 0 0, and the claw hangs one step above it when it is all the way up.
 * `grip` is 0 for open fingers and 1 for closed ones.
 */
export function clawAt(progress: number): { claw: Spot; cat: Spot; grip: number; held: boolean } {
  const drift = (at: number) => 0.5 * between(at, 0.58, 0.74) + 0.45 * between(at, 0.74, 0.88);
  const claw = {
    x: 1.1 * (1 - between(progress, 0.02, 0.2)) + drift(progress),
    y: -1 + between(progress, 0.2, 0.36) - between(progress, GRIP, 0.58) * 0.95 - between(progress, 0.74, 0.88) * 0.05,
  };
  const held = progress >= GRIP && progress < SLIP;
  const grip = between(progress, 0.36, GRIP) * (1 - 0.55 * between(progress, SLIP - 0.03, SLIP + 0.03)) * (1 - between(progress, 0.8, 0.9));
  if (progress < GRIP) return { claw, cat: { x: 0, y: 0 }, grip, held };
  if (held) return { claw, cat: { ...claw }, grip, held };
  // Faster and faster, as things fall.
  const from = clawAt(SLIP - 1e-9).claw;
  return { claw, cat: { x: from.x, y: from.y * (1 - clamp((progress - SLIP) / FALL) ** 2) }, grip, held };
}
