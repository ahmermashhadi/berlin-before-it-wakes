import type { City } from '../types.ts';
import { chapters } from './chapters.ts';
import { people } from './people.ts';
import { windows } from './windows.ts';

export const tokyo: City = {
  id: 'tokyo',
  name: 'Tokyo',
  path: '/tokyo',
  title: 'Tokyo, once around',
  description: 'A scroll story of one rainy day in Tokyo, from an afternoon shower to the first train.',
  hint: 'Scroll with the rain.',
  chapters,
  people,
  peopleChapter: '0420',
  turns: [
    { from: 1137.9, to: 1138.1, into: 'night' },
    { from: 1705.4, to: 1705.6, into: 'day' },
  ],
  windows,
  credits: {
    heading: 'Made in Tokyo, between two trains.',
    text: 'A story told from 15:20 to 04:50.',
    link: 'About this story',
  },
  timeZone: 'Asia/Tokyo',
  place: { latitude: 35.68, longitude: 139.76 },
};
