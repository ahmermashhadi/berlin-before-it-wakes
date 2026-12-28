import type { City } from '../types.ts';
import { chapters } from './chapters.ts';
import { people } from './people.ts';
import { windows } from './windows.ts';

export const karachi: City = {
  id: 'karachi',
  name: 'Karachi',
  path: '/karachi',
  title: 'Karachi, night to night',
  description: 'A scroll story of one full day in Karachi, and four people who are awake in it.',
  hint: 'Scroll until it is night again.',
  chapters,
  people,
  peopleChapter: '0100',
  turns: [
    { from: 385, to: 386, into: 'day' },
    { from: 1135, to: 1136, into: 'night' },
  ],
  windows,
  credits: {
    heading: 'Made in Karachi, between two nights.',
    text: 'A story told from 04:45 to 04:45.',
    link: 'About this story',
  },
  timeZone: 'Asia/Karachi',
  place: { latitude: 24.86, longitude: 67.01 },
};
