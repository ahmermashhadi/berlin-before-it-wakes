import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { chapters } from '../../src/content/chapters.ts';
import { people } from '../../src/content/people.ts';

test('chapters follow the approved times and lengths', () => {
  expect(chapters.map((c) => [c.slug, c.startMinute, c.screens])).toEqual([
    ['empty', 240, 2.5],
    ['first-train', 260, 1.5],
    ['market', 285, 3],
    ['bread', 330, 4],
    ['the-early', 375, 3],
    ['sunrise', 410, 2.5],
    ['awake', 420, 1.5],
  ]);
});

test('each chapter id is its start time', () => {
  for (const c of chapters) {
    const hhmm = `${String(Math.floor(c.startMinute / 60)).padStart(2, '0')}${String(c.startMinute % 60).padStart(2, '0')}`;
    expect(c.id).toBe(hhmm);
  }
});

test('four people, each with 3 to 5 pieces of media', () => {
  expect(people.map((p) => p.slug)).toEqual(['driver', 'florist', 'baker', 'sweeper']);
  for (const p of people) {
    expect(p.media.length).toBeGreaterThanOrEqual(3);
    expect(p.media.length).toBeLessThanOrEqual(5);
  }
});

test('every referenced media file exists', () => {
  const media = [...chapters.flatMap((c) => c.media), ...people.flatMap((p) => [p.portrait, ...p.media])];
  const missing = media.map((m) => m.src).filter((src) => !existsSync(`public${src}`));
  expect(missing).toEqual([]);
});
