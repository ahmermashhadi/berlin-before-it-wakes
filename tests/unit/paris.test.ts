import { expect, test } from 'vitest';
import { keyAt } from '../../src/chapters/second-floor/tune.ts';
import { levels, type Level } from '../../src/content/paris/house.ts';
import { paris } from '../../src/content/paris/index.ts';

test('the story of Paris only ever goes down, until the last chapter', () => {
  const order = paris.chapters.slice(0, -1).map(({ level }) => levels.indexOf(level as Level));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(new Set(order)).toEqual(new Set(levels.map((_, i) => i)));
  expect(paris.chapters.at(-1)!.level).toBe('The whole house');
});

test('the scroll plays the piano like one hand', () => {
  const played = Array.from({ length: 2001 }, (_, i) => keyAt(i / 2000));
  const keys = new Set(played.filter((key) => key !== null));
  expect(keys.size).toBeGreaterThanOrEqual(8);
  for (const key of keys) expect(Number.isInteger(key) && key >= 0 && key <= 13).toBe(true);
  expect(played[0]).toBeNull();
  expect(played.at(-1)).toBeNull();
  // Every key is let go before the next one goes down.
  played.slice(1).forEach((key, i) => expect(key === played[i] || key === null || played[i] === null).toBe(true));
});
