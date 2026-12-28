import type { City } from '../types.ts';
import { chapters } from './chapters.ts';
import { people } from './people.ts';
import { windows } from './windows.ts';

export const istanbul: City = {
  id: 'istanbul',
  name: 'Istanbul',
  path: '/istanbul',
  title: 'Istanbul, shore to shore',
  description: 'A scroll story of one night in Istanbul, and four people who meet on the first boat.',
  hint: 'Scroll to the other side.',
  chapters,
  people,
  peopleChapter: '0700',
  turns: [
    { from: 1105.4, to: 1105.6, into: 'night' },
    { from: 1876, to: 1877, into: 'day' },
  ],
  windows,
  credits: {
    heading: 'Made in Istanbul, between two shores.',
    text: 'A story told from 17:50 to 07:40.',
    link: 'About this story',
  },
  timeZone: 'Europe/Istanbul',
  place: { latitude: 41.02, longitude: 28.97 },
};
