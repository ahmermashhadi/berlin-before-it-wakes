import { expect, test } from 'vitest';
import { frameIndex, loadOrder, nearestLoaded } from '../../src/chapters/bread/frames.ts';

test('progress picks a frame and never runs past the last one', () => {
  expect(frameIndex(0, 120)).toBe(0);
  expect(frameIndex(1, 120)).toBe(119);
  expect(frameIndex(1.2, 120)).toBe(119);
  expect(frameIndex(-0.1, 120)).toBe(0);
});

test('falls back to the nearest loaded frame', () => {
  expect(nearestLoaded(50, new Set([0, 40, 70]))).toBe(40);
  expect(nearestLoaded(50, new Set([50]))).toBe(50);
  expect(nearestLoaded(50, new Set())).toBeNull();
});

test('loads every eighth frame first, then all the others once', () => {
  const order = loadOrder(120);
  expect(order.slice(0, 3)).toEqual([0, 8, 16]);
  expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: 120 }, (_, i) => i));
});
