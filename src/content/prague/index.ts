import type { City } from '../types.ts';
import { chapters } from './chapters.ts';
import { people } from './people.ts';
import { windows } from './windows.ts';

export const prague: City = {
  id: 'prague',
  name: 'Prague',
  path: '/prague',
  title: 'Prague, the shortest day',
  description: 'A scroll story of 21 December in Prague, the day with the least light, and four people who add some.',
  hint: 'Scroll until it gets light.',
  chapters,
  people,
  peopleChapter: '2030',
  turns: [
    { from: 478.4, to: 478.6, into: 'day' },
    { from: 961.9, to: 962.1, into: 'night' },
  ],
  windows,
  credits: {
    heading: 'Made in Prague, in eight hours of light.',
    text: 'A story told from 06:40 to 23:30.',
    link: 'About this story',
  },
  timeZone: 'Europe/Prague',
  place: { latitude: 50.08, longitude: 14.42 },
};
