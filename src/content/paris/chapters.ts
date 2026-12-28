import type { Chapter, Media } from '../types.ts';
import type { Level } from './house.ts';

const image = (src: string, alt: string): Media => ({ kind: 'image', src: `/media/paris/${src}.webp`, alt });
const sound = (slug: string) => `/media/paris/sound/${slug}.wav`;

/** Draft text. To be replaced with real voices. */
export const chapters: Chapter[] = [
  {
    id: '0510',
    slug: 'roofs',
    sound: sound('roofs'),
    title: 'Roofs',
    startMinute: 310,
    screens: 2.5,
    level: 'Roof' satisfies Level,
    lines: ['Up here it is already tomorrow.'],
    media: [
      image('roofs/sky', ''),
      image('roofs/far', 'Gray roofs and a pale dome before sunrise'),
      image('roofs/houses', 'The top floors across the street'),
      image('roofs/roof', 'Chimneys on a zinc roof'),
    ],
    tone: 'turning',
    pace: [[0, 310], [0.72, 347], [1, 450]],
  },
  {
    id: '0730',
    slug: 'zinc',
    sound: sound('zinc'),
    title: 'Zinc',
    startMinute: 450,
    screens: 3,
    level: 'Roof' satisfies Level,
    lines: ['One sheet, then the next.', 'By noon it will be too hot to touch.'],
    media: [
      image('zinc/boards', 'The bare boards of a roof'),
      image('zinc/roofer', 'A roofer kneeling with a hammer'),
    ],
    tone: 'day',
  },
  {
    id: '1000',
    slug: 'sixth-floor',
    sound: sound('sixth-floor'),
    title: 'Sixth floor',
    startMinute: 600,
    screens: 2.5,
    level: 'Sixth floor' satisfies Level,
    lines: ['One window, straight up.', 'The sun comes in without climbing the stairs.'],
    media: [
      image('sixth-floor/room', 'A small room under the roof, with a bed, a basin and one skylight'),
    ],
    tone: 'day',
  },
  {
    id: '1230',
    slug: 'shutters',
    sound: sound('shutters'),
    title: 'Shutters',
    startMinute: 750,
    screens: 3.5,
    level: 'Fifth to third floor' satisfies Level,
    lines: ['Every window keeps one minute.', 'None of them knows about the others.'],
    media: [
      image('shutters/fifth', 'Three windows of the fifth floor: a cat, a paper plane, a trumpet'),
      image('shutters/fourth', 'Three windows of the fourth floor: ironing, a goldfish, a table for two'),
      image('shutters/third', 'Three windows of the third floor: a bath, a cake, a ladder'),
    ],
    tone: 'noon',
  },
  {
    id: '1500',
    slug: 'second-floor',
    sound: sound('second-floor'),
    title: 'Second floor',
    startMinute: 900,
    screens: 3,
    level: 'Second floor' satisfies Level,
    lines: ['The ceiling is high enough for wrong notes.'],
    media: [
      image('second-floor/room', 'A high room with a piano, sheet music and an open window'),
    ],
    tone: 'day',
  },
  {
    id: '1730',
    slug: 'stairs',
    sound: sound('stairs'),
    title: 'The stairs',
    startMinute: 1050,
    screens: 3,
    level: 'Stairs' satisfies Level,
    lines: ['A hundred and eight steps.', 'Everyone here counts them, going up.'],
    media: [
      image('stairs/flight', 'A spiral staircase seen from above'),
      image('stairs/hall', 'The tiles of the hall far below'),
      image('stairs/caretaker', 'The caretaker on the stairs with a bucket'),
    ],
    tone: 'day',
  },
  {
    id: '1930',
    slug: 'terrace',
    sound: sound('terrace'),
    title: 'The terrace',
    startMinute: 1170,
    screens: 2.5,
    level: 'Ground floor' satisfies Level,
    lines: ['All the chairs face the same way.', 'The street is on every evening.'],
    media: [
      image('terrace/cafe', 'A café on the ground floor with its awning out'),
    ],
    tone: 'day',
  },
  {
    id: '2140',
    slug: 'longest-evening',
    sound: sound('longest-evening'),
    title: 'The longest evening',
    startMinute: 1300,
    screens: 4,
    level: 'Ground floor' satisfies Level,
    lines: ['Nobody wants to be the one who goes in.'],
    media: [
      image('longest-evening/gold', 'The house in the last gold light'),
      image('longest-evening/violet', 'The same house with lanterns and musicians'),
    ],
    tone: 'turning',
    pace: [[0, 1300], [0.5, 1318], [1, 1470]],
  },
  {
    id: '0030',
    slug: 'below',
    sound: sound('below'),
    title: 'Below',
    startMinute: 1470,
    screens: 3,
    level: 'Below' satisfies Level,
    lines: ['Under the music there is a cellar.', 'Under the cellar there is a train.'],
    media: [
      image('below/pavement', 'Dancing feet on the pavement'),
      image('below/cellar', 'A cellar with bottles and a bicycle'),
      image('below/pipes', 'Pipes in the ground'),
      image('below/platform', 'A tiled metro platform'),
      image('below/train', 'A lit metro train'),
    ],
  },
  {
    id: '0130',
    slug: 'whole-house',
    sound: sound('whole-house'),
    title: 'The whole house',
    startMinute: 1530,
    screens: 2.5,
    level: 'The whole house',
    lines: ['Tomorrow is a little shorter.'],
    media: [
      image('roofs/sky', ''),
      image('roofs/far', 'The roofs at night'),
      image('roofs/houses', 'The top floors across the street'),
      image('roofs/roof', 'Chimneys on a zinc roof'),
    ],
  },
];

/** The four layers of the opening once the sun is up. */
export const morning: Media[] = [
  image('roofs-by-day/sky', ''),
  image('roofs-by-day/far', ''),
  image('roofs-by-day/houses', ''),
  image('roofs-by-day/roof', ''),
];

/** The whole house, and the night around it. */
export const house: Media[] = [
  image('whole-house/house', 'The house cut open, from the metro to the roof, with every window lit'),
];
