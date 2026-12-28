import type { Media } from './types.ts';

/** Words and pictures of the front page. The street of each city, from the same place at noon and at night. */
export const front = {
  title: 'Two cities, right now',
  description: 'Scroll stories of cities, through one day each. This is what time it is in them.',
  heading: 'The same minute, everywhere.',
  about: 'About',
  streets: {
    berlin: { day: '/media/front/berlin-day.webp', night: '/media/front/berlin-night.webp' },
    karachi: { day: '/media/front/karachi-day.webp', night: '/media/front/karachi-night.webp' },
  },
};

/** Decoration: the band's name and time say it all. */
export const picture = (src: string): Media => ({ kind: 'image', src, alt: '' });
