import { expect, test } from 'vitest';
import { berlin } from '../../src/content/berlin/index.ts';
import type { Turn } from '../../src/content/types.ts';
import { karachi } from '../../src/content/karachi/index.ts';
import { beginsBy, dayAt } from '../../src/lib/light.ts';

const turns: Turn[] = [{ from: 385, to: 386, into: 'day' }, { from: 1135, to: 1136, into: 'night' }];

test('day comes at sunrise and goes at sunset', () => {
  expect([300, 385.5, 720, 1135.5, 1300, 1725].map((minute) => dayAt(minute, turns))).toEqual([0, 0.5, 1, 0.5, 0, 0]);
});

test('Berlin turns to day just before 06:55', () => {
  expect(dayAt(414, berlin.turns)).toBe(0);
  expect(dayAt(416, berlin.turns)).toBe(1);
});

const evening: Turn[] = [{ from: 1105, to: 1106, into: 'night' }, { from: 1876, to: 1877, into: 'day' }];

test('a story whose first turn is into night begins by day', () => {
  expect(beginsBy(evening)).toBe('day');
  expect([1070, 1105.5, 1300, 1876.5, 1900].map((minute) => dayAt(minute, evening))).toEqual([1, 0.5, 0, 0.5, 1]);
});

test('Berlin and Karachi begin at night', () => {
  expect([berlin, karachi].map((city) => beginsBy(city.turns))).toEqual(['night', 'night']);
});
