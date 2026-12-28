import type { City } from '../types.ts';
import { chapters } from './chapters.ts';
import { people } from './people.ts';
import { windows } from './windows.ts';

export const paris: City = {
  id: 'paris',
  name: 'Paris',
  path: '/paris',
  title: 'Paris, top to bottom',
  description: 'A scroll story of one house in Paris on 21 June, the longest day, and four people who hold it up.',
  hint: 'Scroll down. The house goes with you.',
  chapters,
  people,
  peopleChapter: '2140',
  turns: [
    { from: 346.9, to: 347.1, into: 'day' },
    { from: 1317.9, to: 1318.1, into: 'night' },
  ],
  windows,
  credits: {
    heading: 'Made in Paris, one floor at a time.',
    text: 'A story told from 05:10 to 01:30.',
    link: 'About this story',
  },
  timeZone: 'Europe/Paris',
  place: { latitude: 48.86, longitude: 2.35 },
};
