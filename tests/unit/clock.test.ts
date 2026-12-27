import { expect, test } from 'vitest';
import { chapters } from '../../src/content/berlin/chapters.ts';
import type { Chapter } from '../../src/content/types.ts';
import { chapterAt, formatMinute, minuteAt, positionAt } from '../../src/lib/clock.ts';

test('time runs evenly inside each chapter', () => {
  expect(minuteAt(0, chapters)).toBe(240);
  expect(minuteAt(1.25, chapters)).toBe(250);
  expect(minuteAt(2.5, chapters)).toBe(260);
  expect(minuteAt(9, chapters)).toBe(352.5);
});

test('time stops at 22:00 and never starts before 04:00', () => {
  expect(minuteAt(16.5, chapters)).toBe(420);
  expect(minuteAt(28, chapters)).toBe(1290);
  expect(minuteAt(99, chapters)).toBe(1320);
  expect(minuteAt(-1, chapters)).toBe(240);
});

test('a minute maps back to its position', () => {
  expect(positionAt(330, chapters)).toBe(7);
  expect(positionAt(420, chapters)).toBe(16.5);
  for (const position of [0.4, 3, 8.1, 12, 15.9, 17, 22, 27.5, 29]) expect(positionAt(minuteAt(position, chapters), chapters)).toBeCloseTo(position);
});

test('finds the chapter and how far into it the reader is', () => {
  expect(chapterAt(9, chapters)).toMatchObject({ chapter: { id: '0530' }, progress: 0.5 });
  expect(chapterAt(2.5, chapters)).toMatchObject({ chapter: { id: '0420' }, progress: 0 });
  expect(chapterAt(99, chapters)).toMatchObject({ chapter: { id: '2130' }, progress: 1 });
  expect(chapterAt(-1, chapters)).toMatchObject({ chapter: { id: '0400' }, progress: 0 });
});

test('formats minutes, rounding down', () => {
  expect(formatMinute(259.9)).toBe('04:19');
  expect(formatMinute(420)).toBe('07:00');
});

const part = (startMinute: number, screens: number, pace?: Chapter['pace']): Chapter => ({
  id: String(startMinute), slug: '', title: '', startMinute, screens, lines: [], media: [], sound: '', pace,
});
const day = [part(372, 2.5, [[0, 372], [0.5, 385.5], [0.85, 400], [1, 480]]), part(480, 3), part(1500, 3), part(1725, 1)];

test('the display starts again at midnight', () => {
  expect(formatMinute(1439.9)).toBe('23:59');
  expect(formatMinute(1440)).toBe('00:00');
  expect(formatMinute(1725)).toBe('04:45');
});

test('a chapter can spend longer on some of its minutes', () => {
  expect(minuteAt(1.25, day)).toBeCloseTo(385.5);
  expect(minuteAt(2.125, day)).toBeCloseTo(400);
  expect(minuteAt(2.5, day)).toBe(480);
  for (const p of [0.3, 1.25, 2.2, 2.45, 4.9, 7]) expect(positionAt(minuteAt(p, day), day)).toBeCloseTo(p);
});

test('the same hour on the second day is another place', () => {
  expect(positionAt(1725, day)).toBe(8.5);
  expect(positionAt(285, day)).toBe(0);
});
