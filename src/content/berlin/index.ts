import type { City } from '../types.ts';
import { chapters } from './chapters.ts';
import { people } from './people.ts';
import { windows } from './windows.ts';

export const berlin: City = {
  id: 'berlin',
  name: 'Berlin',
  path: '',
  title: 'Berlin before it wakes',
  description: 'A scroll story of Berlin from 04:00 to 07:00, and the people who wake it.',
  hint: 'Scroll to let the morning in.',
  chapters,
  people,
  peopleChapter: '0615',
  // Quick, because light and dark digits cancel each other out halfway.
  turns: [{ from: 414.85, to: 415.15, into: 'day' }],
  windows,
  credits: {
    heading: 'Made in Berlin, before breakfast.',
    text: 'A story told between 04:00 and 07:00.',
    link: 'About this story',
  },
};
