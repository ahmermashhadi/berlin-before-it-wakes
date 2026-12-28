import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { berlin } from '../../src/content/berlin/index.ts';
import { istanbul } from '../../src/content/istanbul/index.ts';
import { karachi } from '../../src/content/karachi/index.ts';
import { paris } from '../../src/content/paris/index.ts';
import { prague } from '../../src/content/prague/index.ts';
import { tokyo } from '../../src/content/tokyo/index.ts';

const { chapters, people } = berlin;
const cities = [berlin, karachi, istanbul, tokyo, prague, paris];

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

test('all stories are equally long', () => {
  const length = (city: (typeof cities)[number]) => city.chapters.reduce((sum, chapter) => sum + chapter.screens, 0);
  expect(cities.map(length)).toEqual(cities.map(() => 29.5));
});

test('Berlin lives next to the other cities', () => {
  expect(berlin.path).toBe('/berlin');
  expect(berlin.peopleChapter).toBe('0615');
});

test('Istanbul follows the approved times and lengths', () => {
  expect(istanbul.chapters.map((c) => [c.id, c.slug, c.startMinute, c.screens])).toEqual([
    ['1750', 'last-light', 1070, 2.5],
    ['1820', 'the-crossing', 1100, 4],
    ['1945', 'the-lines', 1185, 3.5],
    ['2115', 'the-table', 1275, 3],
    ['2330', 'last-boat', 1410, 2],
    ['0200', 'the-strait', 1560, 3],
    ['0340', 'soup', 1660, 3],
    ['0520', 'rings', 1760, 2.5],
    ['0700', 'first-boat', 1860, 4],
    ['0740', 'the-same-street', 1900, 2],
  ]);
  expect(istanbul.people.map((p) => p.slug)).toEqual(['deckhand', 'angler', 'soup-cook', 'simit-seller']);
  expect(istanbul.peopleChapter).toBe('0700');
});

test('Tokyo follows the times and lengths of its design', () => {
  expect(tokyo.chapters.map((c) => [c.id, c.startMinute, c.screens])).toEqual([
    ['1520', 920, 2.5],
    ['1730', 1050, 3.5],
    ['1850', 1130, 3.5],
    ['2010', 1210, 3],
    ['2230', 1350, 2.5],
    ['0030', 1470, 3],
    ['0210', 1570, 3.5],
    ['0400', 1680, 2.5],
    ['0420', 1700, 4],
    ['0450', 1730, 1.5],
  ]);
  expect(tokyo.people.map((p) => p.slug)).toEqual(['guard', 'owner', 'filler', 'buyer']);
});

test('Prague follows the times and lengths of its design', () => {
  expect(prague.chapters.map((c) => [c.id, c.startMinute, c.screens])).toEqual([
    ['0640', 400, 2.5],
    ['0710', 430, 3.5],
    ['0750', 470, 2.5],
    ['0855', 535, 3.5],
    ['1100', 660, 3],
    ['1330', 810, 2.5],
    ['1545', 945, 3.5],
    ['1800', 1080, 3],
    ['2030', 1230, 3.5],
    ['2330', 1410, 2],
  ]);
  expect(prague.people.map((p) => p.slug)).toEqual(['keeper', 'puppet-maker', 'lamplighter', 'carp-seller']);
});

test('Paris follows the times and lengths of its design', () => {
  expect(paris.chapters.map((c) => [c.id, c.startMinute, c.screens])).toEqual([
    ['0510', 310, 2.5],
    ['0730', 450, 3],
    ['1000', 600, 2.5],
    ['1230', 750, 3.5],
    ['1500', 900, 3],
    ['1730', 1050, 3],
    ['1930', 1170, 2.5],
    ['2140', 1300, 4],
    ['0030', 1470, 3],
    ['0130', 1530, 2.5],
  ]);
  expect(paris.people.map((p) => p.slug)).toEqual(['roofer', 'piano-teacher', 'caretaker', 'metro-driver']);
});

test('the typeface has every letter of the stories', () => {
  const ranges = [...readFileSync('node_modules/@fontsource/barlow-condensed/500.css', 'utf8').matchAll(/unicode-range:\s*([^;]+);/g)]
    .flatMap(([, list]) => list!.split(','))
    .map((range) => range.trim().replace('U+', '').split('-').map((code) => parseInt(code, 16)))
    .map(([from, to]) => [from!, to ?? from!] as const);
  const texts = cities.flatMap((city) => [city.name, city.title, ...city.chapters.flatMap((c) => [c.title, ...c.lines]), ...city.people.flatMap((p) => [p.name, p.role, p.text])]).join('') + 'ğĞıİşŞçÇöÖüÜ' + 'áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ';
  const missing = [...new Set(texts)].filter((letter) => !ranges.some(([from, to]) => letter.codePointAt(0)! >= from && letter.codePointAt(0)! <= to));
  expect(missing).toEqual([]);
});
