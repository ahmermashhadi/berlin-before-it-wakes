import { expect, test } from 'vitest';
import { carpAt, CARP, flee } from '../../src/chapters/carp/pond.ts';
import { puppetAt } from '../../src/chapters/strings/puppet.ts';
import { STATUES, statueAt } from '../../src/chapters/the-bridge/walk.ts';

test('statues only ever come closer, and each is seen on the way', () => {
  for (let i = 0; i < STATUES; i++) {
    let last = 0;
    let seen = 0;
    for (let progress = 0; progress <= 1; progress += 0.01) {
      const { size, shown } = statueAt(i, progress);
      if (size > 0) {
        expect(size).toBeGreaterThanOrEqual(last);
        last = size;
      }
      seen = Math.max(seen, shown);
    }
    expect(seen).toBeGreaterThan(0.9);
  }
  expect(statueAt(STATUES - 1, 1).shown).toBeGreaterThan(0.9);
});

test('the puppet lies on the floor, and then stands on it', () => {
  const heap = puppetAt(0, 0, 0);
  const upright = puppetAt(1, 0, 0);
  expect(heap.head.y).toBeGreaterThan(upright.head.y + 150);
  for (const foot of upright.feet) expect(Math.abs(foot.y - 130)).toBeLessThan(8);
  // Nothing sinks below the floor on the way up.
  for (let up = 0; up <= 1; up += 0.02) for (const point of [...puppetAt(up, 0, 0).feet, ...puppetAt(up, 0, 0).knees]) expect(point.y).toBeLessThan(150);
});

test('a hand of the puppet follows to the side where the reader is', () => {
  const [, right] = puppetAt(1, 1, 1).hands;
  const [left] = puppetAt(1, -1, 1).hands;
  expect(right!.y).toBeLessThan(puppetAt(1, 0, 0).hands[1]!.y - 60);
  expect(left!.y).toBeLessThan(puppetAt(1, 0, 0).hands[0]!.y - 60);
});

test('carp stay in the tub, whatever they flee from', () => {
  for (let turn = 0; turn < 12; turn += 0.13)
    for (let i = 0; i < CARP; i++) {
      const carp = carpAt(i, turn);
      expect(Math.hypot(carp.x, carp.y)).toBeLessThan(0.85);
      const away = flee(carp, { x: 0.1, y: -0.2 });
      expect(Math.hypot(carp.x + away.x, carp.y + away.y)).toBeLessThan(0.86);
    }
});

test('a carp flees from a hand nearby, and not from one far away', () => {
  const carp = { x: 0.2, y: 0 };
  expect(flee(carp, { x: 0.1, y: 0 }).x).toBeGreaterThan(0.2);
  expect(flee(carp, { x: -0.7, y: 0 })).toEqual({ x: 0, y: 0 });
});
