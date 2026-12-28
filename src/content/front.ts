import type { Media } from './types.ts';

/** Words and pictures of the front page. The street of each city, from the same place by day and at night. One of the two is the first view of its story. */
export const front = {
  title: 'Five cities, right now',
  description: 'Scroll stories of cities, through one day each. This is what time it is in them.',
  heading: 'The same minute, everywhere.',
  about: 'About',
  streets: {
    berlin: { day: '/media/front/berlin-day.webp', night: '/media/front/berlin-night.webp' },
    karachi: { day: '/media/front/karachi-day.webp', night: '/media/front/karachi-night.webp' },
    istanbul: { day: '/media/front/istanbul-day.webp', night: '/media/front/istanbul-night.webp' },
    tokyo: { day: '/media/front/tokyo-day.webp', night: '/media/front/tokyo-night.webp' },
    prague: { day: '/media/front/prague-day.webp', night: '/media/front/prague-night.webp' },
    paris: { day: '/media/front/paris-day.webp', night: '/media/front/paris-night.webp' },
  },
};

/** Decoration: the band's name and time say it all. */
export const picture = (src: string): Media => ({ kind: 'image', src, alt: '' });
