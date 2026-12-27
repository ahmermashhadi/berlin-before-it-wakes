import { expect, test } from 'vitest';
import { gains } from '../../src/lib/ambience.ts';

const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

test('one chapter sounds alone in its middle', () => {
  expect(gains(2, 0.5, 7)).toEqual([0, 0, 1, 0, 0, 0, 0]);
});

test('two chapters meet halfway at their border, from both sides', () => {
  expect(gains(2, 1, 7)).toEqual([0, 0, 0.5, 0.5, 0, 0, 0]);
  expect(gains(3, 0, 7)).toEqual([0, 0, 0.5, 0.5, 0, 0, 0]);
});

test('the story starts and ends at full volume, and never gets louder between', () => {
  expect(gains(0, 0, 7)[0]).toBe(1);
  expect(gains(6, 1, 7)[6]).toBe(1);
  for (let chapter = 0; chapter < 7; chapter++) {
    for (let progress = 0; progress <= 1; progress += 0.05) expect(total(gains(chapter, progress, 7))).toBeCloseTo(1);
  }
});
