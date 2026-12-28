import type { Media, Person } from '../types.ts';

const pictures = (slug: string, alts: string[]): Media[] =>
  alts.map((alt, i) => ({ kind: 'image', src: `/media/istanbul/people/${slug}-${i + 1}.webp`, alt }));

const portrait = (slug: string, alt: string): Media => ({ kind: 'image', src: `/media/istanbul/people/${slug}.webp`, alt });

/** Draft text. Replace it with each person's own words, with their permission. */
export const people: Person[] = [
  {
    slug: 'deckhand',
    name: 'The deckhand',
    role: 'Changes continents all day',
    text: 'I throw the rope in Europe and I throw it in Asia. People ask which side I like better. I like the middle, when nobody needs the rope.',
    portrait: portrait('deckhand', 'Portrait of the deckhand'),
    media: pictures('deckhand', ['A rope around an iron post', 'The gangway, half down', 'White water behind the ferry']),
  },
  {
    slug: 'angler',
    name: 'The angler',
    role: 'Came for the fish, stays for the railing',
    text: 'If I wanted fish, I would go to the fishmonger. Here you stand next to someone for ten years, and one evening they tell you their name.',
    portrait: portrait('angler', 'Portrait of the angler'),
    media: pictures('angler', ['Rods leaning on the railing', 'Three small fish in a bucket', 'Lights moving on the water']),
  },
  {
    slug: 'soup-cook',
    name: 'The soup cook',
    role: 'Knows who had a good night',
    text: 'At three come the ones who danced, at four the ones who drove them, at five the ones who start work. I give all of them the same spoon.',
    portrait: portrait('soup-cook', 'Portrait of the soup cook'),
    media: pictures('soup-cook', ['A ladle over a wide pot', 'Lemons and red pepper on the counter', 'The window, white with steam']),
  },
  {
    slug: 'simit-seller',
    name: 'The simit seller',
    role: 'Carries breakfast on one tray',
    text: 'The tray is heavy at seven and light at ten. I am the other way around. The ferry is the only place where I sit down, so please buy one after we land.',
    portrait: portrait('simit-seller', 'Portrait of the simit seller'),
    media: pictures('simit-seller', ['Rings of bread covered in sesame', 'The tray on a folded cloth', 'The landing, before the crowd']),
  },
];
