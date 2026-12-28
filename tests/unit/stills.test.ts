import { expect, test } from 'vitest';
import { stills } from '../../src/lib/stills.ts';

test('a chapter is cut into still moments that fade into each other', () => {
  expect(stills(0, 3)).toEqual({ moment: 0, shown: 1 });
  expect(stills(0.5, 3)).toEqual({ moment: 1, shown: 1 });
  expect(stills(1, 3)).toEqual({ moment: 2, shown: 1 });
});

test('the change itself is never seen', () => {
  for (const [before, after] of [[0.333, 0.334], [0.666, 0.667]] as const) {
    expect(stills(after, 3).moment).toBe(stills(before, 3).moment + 1);
    for (const progress of [before, after]) expect(stills(progress, 3).shown).toBeLessThan(0.05);
  }
});
