import { expect, test } from 'vitest';
import { shadowAt } from '../../src/lib/sun.ts';

test('shadows are shortest at 12:36 and lean the other way after it', () => {
  const lengths = [660, 720, 756, 840, 960].map((minute) => shadowAt(minute).length);
  expect(Math.min(...lengths)).toBe(lengths[2]);
  expect(lengths[2]).toBeCloseTo(0.37, 2);
  expect(shadowAt(756).lean).toBeCloseTo(0);
  expect(shadowAt(700).lean).toBeLessThan(0);
  expect(shadowAt(700).lean).toBeCloseTo(-shadowAt(812).lean);
});

test('shadows stay within limits when the sun is low or gone', () => {
  expect(shadowAt(1090).length).toBeLessThanOrEqual(3);
  expect(shadowAt(1300).length).toBe(3);
  expect(shadowAt(1300).lean).toBe(60);
});
