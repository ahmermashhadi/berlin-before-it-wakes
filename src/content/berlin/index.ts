import type { City } from '../types.ts';
import { chapters } from './chapters.ts';
import { people } from './people.ts';
import { windows } from './windows.ts';

export const berlin: City = {
  id: 'berlin',
  name: 'Berlin',
  path: '/berlin',
  title: 'Berlin, lamp to lamp',
  description: 'A scroll story of one day in Berlin, and the four people who wake it.',
  hint: 'Scroll to let the morning in.',
  chapters,
  people,
  peopleChapter: '0615',
  // Quick, because light and dark digits cancel each other out halfway.
  turns: [
    { from: 414.85, to: 415.15, into: 'day' },
    // The dark shop, and out again. Almost a cut, because time runs fast here.
    { from: 1044.8, to: 1045.2, into: 'night' },
    { from: 1154.3, to: 1154.7, into: 'day' },
    { from: 1176.5, to: 1177.5, into: 'night' },
  ],
  windows,
  credits: {
    heading: 'Made in Berlin, between two nights.',
    text: 'A story told from 04:00 to 22:00.',
    link: 'About this story',
  },
  timeZone: 'Europe/Berlin',
  place: { latitude: 52.52, longitude: 13.4 },
};
