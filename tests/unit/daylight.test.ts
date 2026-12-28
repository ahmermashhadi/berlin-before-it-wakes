import { expect, test } from 'vitest';
import { berlin } from '../../src/content/berlin/index.ts';
import { karachi } from '../../src/content/karachi/index.ts';
import { dayIn, sunHeight } from '../../src/lib/daylight.ts';

const inBerlin = (iso: string) => sunHeight(new Date(iso), berlin.place);

test('the sun rises and sets in Berlin when the almanac says so', () => {
  // 1 April: 06:44 and 19:37, summer time. The upper edge shows while the center is still 0.8 degrees below.
  expect(inBerlin('2027-04-01T04:44:00Z')).toBeCloseTo(-0.8, 0);
  expect(inBerlin('2027-04-01T17:37:00Z')).toBeCloseTo(-0.8, 0);
  // Longest and shortest day, at their highest: 90 - 52.5 plus or minus 23.4.
  expect(inBerlin('2027-06-21T11:08:00Z')).toBeCloseTo(60.9, 0);
  expect(inBerlin('2027-12-22T11:05:00Z')).toBeCloseTo(14.1, 0);
});

test('one moment can be day in one city and night in the other', () => {
  const at = (iso: string) => [berlin, karachi].map((city) => dayIn(new Date(iso), city.place));
  expect(at('2027-12-28T10:00:00Z')).toEqual([1, 1]);
  expect(at('2027-12-28T03:30:00Z')).toEqual([0, 1]); // 04:30 and 08:30
  expect(at('2027-12-28T14:30:00Z')).toEqual([expect.any(Number), 0]); // 15:30 and 19:30
  expect(at('2027-12-28T14:30:00Z')[0]).toBeGreaterThan(0.5);
  expect(at('2027-12-28T22:00:00Z')).toEqual([0, 0]);
});
