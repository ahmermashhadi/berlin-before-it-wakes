import { expect, test } from 'vitest';
import { levels, type Level } from '../../src/content/paris/house.ts';
import { paris } from '../../src/content/paris/index.ts';

test('the story of Paris only ever goes down, until the last chapter', () => {
  const order = paris.chapters.slice(0, -1).map(({ level }) => levels.indexOf(level as Level));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(new Set(order)).toEqual(new Set(levels.map((_, i) => i)));
  expect(paris.chapters.at(-1)!.level).toBe('The whole house');
});
