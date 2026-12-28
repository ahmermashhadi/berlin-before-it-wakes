import { expect, test } from 'vitest';
import { clawAt } from '../../src/chapters/almost/claw.ts';
import { crowd, walked } from '../../src/chapters/umbrellas/crowd.ts';

const people = crowd();
/** Where everyone is, in umbrella widths. The road is `wide` of them wide. */
const places = (progress: number, wide: number) => people.map((one) => ({ ...one, ...walked(one, progress, wide) }));

for (const wide of [3.5, 9, 16, 24]) {
  test(`nobody bumps into anybody on a road ${wide} umbrellas wide`, () => {
    for (let progress = 0; progress <= 1; progress += 0.02) {
      const all = places(progress, wide);
      all.forEach((one, i) => {
        for (const other of all.slice(0, i)) expect(Math.hypot(one.x - other.x, one.y - other.y)).toBeGreaterThan(0.98);
      });
    }
  });

  test(`both sides wait at the edge and end beyond the other one, ${wide} umbrellas wide`, () => {
    for (const one of places(0, wide)) expect(one.from === 'left' ? one.x < 1 : one.x > wide - 1).toBe(true);
    for (const one of places(1, wide)) expect(one.from === 'left' ? one.x > wide : one.x < 0).toBe(true);
  });
}

test('the claw takes the cat, lifts it, and loses it', () => {
  const [before, held, after] = [clawAt(0.1), clawAt(0.6), clawAt(1)];
  expect(before.held).toBe(false);
  expect(before.cat).toEqual({ x: 0, y: 0 });
  expect(held.held).toBe(true);
  expect(held.cat.y).toBeLessThan(-0.5);
  expect(after.held).toBe(false);
  expect(after.cat.y).toBeCloseTo(0, 9);
  expect(after.cat.x).not.toBe(0);
});

test('nothing in the machine jumps', () => {
  for (let progress = 0; progress < 1; progress += 0.005) {
    const [now, next] = [clawAt(progress), clawAt(progress + 0.005)];
    for (const part of ['claw', 'cat'] as const) expect(Math.hypot(now[part].x - next[part].x, now[part].y - next[part].y)).toBeLessThan(0.12);
  }
});
