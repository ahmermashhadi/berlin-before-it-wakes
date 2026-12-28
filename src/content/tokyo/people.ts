import type { Media, Person } from '../types.ts';

const pictures = (slug: string, alts: string[]): Media[] =>
  alts.map((alt, i) => ({ kind: 'image', src: `/media/tokyo/people/${slug}-${i + 1}.webp`, alt }));

const portrait = (slug: string, alt: string): Media => ({ kind: 'image', src: `/media/tokyo/people/${slug}.webp`, alt });

/** Draft text. Replace it with each person's own words, with their permission. */
export const people: Person[] = [
  {
    slug: 'guard',
    name: 'The station guard',
    role: 'Closes the day by hand',
    text: 'I point at the clock, at the doors, at the empty track. Pointing makes you look. In twenty years I have pointed at nothing a great many times, and that is the job.',
    portrait: portrait('guard', 'Portrait of the station guard'),
    media: pictures('guard', ['White gloves on a railing', 'A clock above the platform', 'The track, empty']),
  },
  {
    slug: 'owner',
    name: 'The bar owner',
    role: 'Has six seats and no opinion',
    text: 'With six seats you hear everything. So I polish the glass and hear nothing. If a seventh person comes, somebody always remembers a train.',
    portrait: portrait('owner', 'Portrait of the bar owner'),
    media: pictures('owner', ['A row of glasses, drying', 'Six stools, five of them warm', 'The cloth over the door']),
  },
  {
    slug: 'filler',
    name: 'The machine filler',
    role: 'Keeps the lights company',
    text: 'Hot on the left, cold on the right. In June I move the coffee to the cold side. Nobody writes to thank me, but they would notice the day I forgot.',
    portrait: portrait('filler', 'Portrait of the machine filler'),
    media: pictures('filler', ['Cans in a row', 'A van with its door open', 'An open machine, full of light']),
  },
  {
    slug: 'buyer',
    name: 'The tuna buyer',
    role: 'Reads fish like a letter',
    text: 'You look at the cut, you warm a little between two fingers, and then you know. Or you think you know, and you pay for it until Friday.',
    portrait: portrait('buyer', 'Portrait of the tuna buyer'),
    media: pictures('buyer', ['A flashlight and a notebook', 'Painted numbers on a fish', 'Ice on a wet floor']),
  },
];
