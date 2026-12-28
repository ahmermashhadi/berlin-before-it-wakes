import type { Media, Person } from '../types.ts';

const pictures = (slug: string, alts: string[]): Media[] =>
  alts.map((alt, i) => ({ kind: 'image', src: `/media/people/${slug}-${i + 1}.webp`, alt }));

const portrait = (slug: string, alt: string): Media => ({ kind: 'image', src: `/media/people/${slug}.webp`, alt });

/** Draft text. Replace it with each person's own words, with their permission. */
export const people: Person[] = [
  {
    slug: 'driver',
    name: 'The driver',
    role: 'Takes the first train out',
    text: 'The platform is empty when the doors open. Later there will be elbows and coffee, but the first run is quiet enough to hear the rails. I am home before the evening crowd, and asleep before the last train.',
    portrait: portrait('driver', 'Portrait of the driver'),
    media: pictures('driver', ['The empty cab', 'A hand on the controls', 'Tracks in the headlights']),
  },
  {
    slug: 'florist',
    name: 'The florist',
    role: 'Buys color in the dark',
    text: 'You choose with your hands more than your eyes. A good stem is cold and firm, and it squeaks a little when you press the bunch. At night the flowers stand on other people’s tables, and I am the one asleep.',
    portrait: portrait('florist', 'Portrait of the florist'),
    media: pictures('florist', ['Crates by the van', 'Hands sorting stems', 'A bucket of white flowers', 'The van, full']),
  },
  {
    slug: 'baker',
    name: 'The baker',
    role: 'Has been awake the longest',
    text: 'The dough decides when the day starts. By the time the street smells of bread, the hardest part is already over. I sleep twice: once when the shops open, and once when everyone else goes out.',
    portrait: portrait('baker', 'Portrait of the baker'),
    media: pictures('baker', ['Flour on the table', 'The oven door', 'Loaves cooling on a rack', 'The shop light']),
  },
  {
    slug: 'sweeper',
    name: 'The street sweeper',
    role: 'Erases last night',
    text: 'People think the city wakes up clean. It is nice, in a way, that they never have to wonder about it. I switch off early. Somebody has to go first.',
    portrait: portrait('sweeper', 'Portrait of the street sweeper'),
    media: pictures('sweeper', ['A broom against a wall', 'Wet stones', 'The last corner']),
  },
];
