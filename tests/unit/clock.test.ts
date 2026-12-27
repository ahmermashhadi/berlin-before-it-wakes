import { expect, test } from 'vitest';
import { chapters } from '../../src/content/berlin/chapters.ts';
import { chapterAt, formatMinute, minuteAt, positionAt } from '../../src/lib/clock.ts';

test('time runs evenly inside each chapter', () => {
  expect(minuteAt(0, chapters)).toBe(240);
  expect(minuteAt(1.25, chapters)).toBe(250);
  expect(minuteAt(2.5, chapters)).toBe(260);
  expect(minuteAt(9, chapters)).toBe(352.5);
});

test('time stops at 07:00 and never starts before 04:00', () => {
  expect(minuteAt(16.5, chapters)).toBe(420);
  expect(minuteAt(99, chapters)).toBe(420);
  expect(minuteAt(-1, chapters)).toBe(240);
});

test('a minute maps back to its position', () => {
  expect(positionAt(330, chapters)).toBe(7);
  expect(positionAt(420, chapters)).toBe(16.5);
  for (const position of [0.4, 3, 8.1, 12, 15.9]) expect(positionAt(minuteAt(position, chapters), chapters)).toBeCloseTo(position);
});

test('finds the chapter and how far into it the reader is', () => {
  expect(chapterAt(9, chapters)).toMatchObject({ chapter: { id: '0530' }, progress: 0.5 });
  expect(chapterAt(2.5, chapters)).toMatchObject({ chapter: { id: '0420' }, progress: 0 });
  expect(chapterAt(99, chapters)).toMatchObject({ chapter: { id: '0700' }, progress: 1 });
  expect(chapterAt(-1, chapters)).toMatchObject({ chapter: { id: '0400' }, progress: 0 });
});

test('formats minutes, rounding down', () => {
  expect(formatMinute(259.9)).toBe('04:19');
  expect(formatMinute(420)).toBe('07:00');
});
