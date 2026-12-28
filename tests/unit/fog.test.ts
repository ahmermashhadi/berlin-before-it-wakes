import { describe, expect, test } from 'vitest';
import { cellsNear } from '../../src/chapters/soup/fog.ts';

describe('the cells of the glass near a point', () => {
  test('a point in the middle of a cell reaches its four neighbors', () => {
    // 5 x 5, the middle cell is 12
    expect(cellsNear(0.5, 0.5, 5, 5, 1.1)).toEqual([7, 11, 12, 13, 17]);
  });
  test('a corner reaches only cells that exist', () => {
    expect(cellsNear(0, 0, 12, 7, 1.6)).toEqual([0, 1, 12]);
    expect(cellsNear(1, 1, 12, 7, 1.6)).toEqual([71, 82, 83]);
  });
  test('without reach there are none', () => {
    expect(cellsNear(0.5, 0.5, 5, 5, 0)).toEqual([]);
  });
});
