import type { Media, Person } from '../types.ts';

const pictures = (slug: string, alts: string[]): Media[] =>
  alts.map((alt, i) => ({ kind: 'image', src: `/media/prague/people/${slug}-${i + 1}.webp`, alt }));

const portrait = (slug: string, alt: string): Media => ({ kind: 'image', src: `/media/prague/people/${slug}.webp`, alt });

/** Draft text. Replace it with each person's own words, with their permission. */
export const people: Person[] = [
  {
    slug: 'keeper',
    name: 'The clock keeper',
    role: 'Is asked for the time all day',
    text: 'People film the figures and leave. The interesting part is behind the wall, where it is cold and everything is a little late. I bring it back, a tooth at a time.',
    portrait: portrait('keeper', 'Portrait of the clock keeper'),
    media: pictures('keeper', ['Iron wheels behind the dial', 'An oil can on a stone sill', 'A figure waiting for its turn']),
  },
  {
    slug: 'puppet-maker',
    name: 'The puppet maker',
    role: 'Knows when to let go',
    text: 'You carve the hands last. Before that it is wood. After that it looks at you, and you have to be careful what you say.',
    portrait: portrait('puppet-maker', 'Portrait of the puppet maker'),
    media: pictures('puppet-maker', ['Unpainted heads on a shelf', 'A knife and curls of wood', 'A pair of small hands']),
  },
  {
    slug: 'lamplighter',
    name: 'The lamplighter',
    role: 'Walks one bridge, twice',
    text: 'One side going, the other side coming back. Children count along. I have never told them that I count too.',
    portrait: portrait('lamplighter', 'Portrait of the lamplighter'),
    media: pictures('lamplighter', ['A pole with a brass hook', 'A flame behind glass', 'The bridge with half its lamps on']),
  },
  {
    slug: 'carp-seller',
    name: 'The carp seller',
    role: 'Sells fish, answers questions',
    text: 'They ask me how to cook it, and then they ask me how to keep it. About one in ten takes it home alive and calls it something. I do not count those as sold.',
    portrait: portrait('carp-seller', 'Portrait of the carp seller'),
    media: pictures('carp-seller', ['Wet gloves on the edge of a tub', 'A scale with a brass pan', 'A child looking into the water']),
  },
];
