import { expect, test } from 'vitest';
import { expandFrom } from '../../src/people/geometry.ts';

test('places a full screen exactly over the card', () => {
  expect(expandFrom({ x: 100, y: 200, width: 300, height: 400 }, { x: 0, y: 0, width: 1200, height: 800 })).toEqual({
    x: 100,
    y: 200,
    scaleX: 0.25,
    scaleY: 0.5,
  });
});
