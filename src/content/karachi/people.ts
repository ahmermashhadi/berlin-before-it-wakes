import type { Media, Person } from '../types.ts';

const pictures = (slug: string, alts: string[]): Media[] =>
  alts.map((alt, i) => ({ kind: 'image', src: `/media/karachi/people/${slug}-${i + 1}.webp`, alt }));

const portrait = (slug: string, alt: string): Media => ({ kind: 'image', src: `/media/karachi/people/${slug}.webp`, alt });

/** Draft text. Replace it with each person's own words, with their permission. */
export const people: Person[] = [
  {
    slug: 'fisher',
    name: 'The fisher',
    role: 'Sleeps while the city works',
    text: 'You come back when the lamps on shore are brighter than the stars. By the time the city wants its fish, you are asleep and it is somebody else’s fish.',
    portrait: portrait('fisher', 'Portrait of the fisher'),
    media: pictures('fisher', ['Wooden boats tied side by side', 'A net drying on a rail', 'Baskets of silver fish']),
  },
  {
    slug: 'chai-maker',
    name: 'The chai maker',
    role: 'Knows every order, no names',
    text: 'I know who takes two sugars and who says one but wants two. Names I never ask. If you come every morning, what would I need your name for?',
    portrait: portrait('chai-maker', 'Portrait of the chai maker'),
    media: pictures('chai-maker', ['A kettle over the flame', 'Glasses in a row', 'Tea seen from above', 'The bench outside']),
  },
  {
    slug: 'bus-driver',
    name: 'The bus driver',
    role: 'Same street, never the same crowd',
    text: 'People photograph the bus, not the driver. That is fair. They dressed her for a wedding, and I only take her to work.',
    portrait: portrait('bus-driver', 'Portrait of the bus driver'),
    media: pictures('bus-driver', ['Painted flowers beside the door', 'The road through the front window', 'Beads swinging from the mirror']),
  },
  {
    slug: 'grill-cook',
    name: 'The grill cook',
    role: 'Starts when others finish',
    text: 'At five I light the coal and it argues with me. By nine we agree. After midnight only the good customers are left, the ones who do not look at the time.',
    portrait: portrait('grill-cook', 'Portrait of the grill cook'),
    media: pictures('grill-cook', ['Skewers over red coal', 'A stack of bread', 'Smoke under a lamp']),
  },
];
