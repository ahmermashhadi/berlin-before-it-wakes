import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { berlin } from '../../src/content/berlin/index.ts';
import { karachi } from '../../src/content/karachi/index.ts';

const { chapters, people } = berlin;
const cities = [berlin, karachi];

test('chapters follow the approved times and lengths', () => {
  expect(chapters.map((c) => [c.slug, c.startMinute, c.screens])).toEqual([
    ['empty', 240, 2.5],
    ['first-train', 260, 1.5],
    ['market', 285, 3],
    ['bread', 330, 4],
    ['the-early', 375, 3],
    ['sunrise', 410, 2.5],
    ['awake', 420, 1.5],
    ['courtyards', 600, 2.5],
    ['the-field', 900, 3],
    ['spaeti', 1050, 2],
    ['lamps-on', 1160, 2.5],
    ['lights-out', 1290, 1.5],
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

test('Karachi follows the approved times and lengths', () => {
  expect(karachi.chapters.map((c) => [c.id, c.startMinute, c.screens])).toEqual([
    ['0445', 285, 2.5],
    ['0508', 308, 2.5],
    ['0525', 325, 3],
    ['0542', 342, 2.5],
    ['0612', 372, 2.5],
    ['0800', 480, 3],
    ['1100', 660, 2],
    ['1630', 990, 2],
    ['1820', 1100, 2.5],
    ['2100', 1260, 3],
    ['0100', 1500, 3],
    ['again', 1725, 1],
  ]);
  expect(karachi.people.map((p) => p.slug)).toEqual(['fisher', 'chai-maker', 'bus-driver', 'grill-cook']);
});

test('every referenced media file exists', () => {
  const media = cities.flatMap((city) => [...city.chapters.flatMap((c) => c.media), ...city.people.flatMap((p) => [p.portrait, ...p.media])]);
  const missing = media.map((m) => m.src).filter((src) => !existsSync(`public${src}`));
  expect(missing).toEqual([]);
});

for (const city of cities) {
  test(`${city.name}: chapter ids are unique, and the people have a chapter`, () => {
    expect(new Set(city.chapters.map((c) => c.id)).size).toBe(city.chapters.length);
    expect(city.chapters.some((c) => c.id === city.peopleChapter)).toBe(true);
  });
}

test('Berlin and Karachi are equally long', () => {
  const length = (city: (typeof cities)[number]) => city.chapters.reduce((sum, chapter) => sum + chapter.screens, 0);
  expect(length(berlin)).toBe(length(karachi));
});

test('Berlin lives next to the other cities', () => {
  expect(berlin.path).toBe('/berlin');
  expect(berlin.peopleChapter).toBe('0615');
});
