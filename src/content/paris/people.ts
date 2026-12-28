import type { Media, Person } from '../types.ts';

const pictures = (slug: string, alts: string[]): Media[] =>
  alts.map((alt, i) => ({ kind: 'image', src: `/media/paris/people/${slug}-${i + 1}.webp`, alt }));

const portrait = (slug: string, alt: string): Media => ({ kind: 'image', src: `/media/paris/people/${slug}.webp`, alt });

/** Draft text. Replace it with each person's own words, with their permission. */
export const people: Person[] = [
  {
    slug: 'roofer',
    name: 'The roofer',
    role: 'Has the best view, looks at his hands',
    text: 'People ask about the view. I look at the seam. If I do it well, nobody will think of this roof for fifty years, and that is the nicest thing you can say about it.',
    portrait: portrait('roofer', 'Portrait of the roofer'),
    media: pictures('roofer', ['A hammer on a sheet of zinc', 'A seam between two sheets', 'A lunch box beside a chimney']),
  },
  {
    slug: 'piano-teacher',
    name: 'The piano teacher',
    role: 'Hears the whole house',
    text: 'I leave the window open in summer. Somebody on the fourth floor has learned the whole piece by now, just from hearing it go wrong.',
    portrait: portrait('piano-teacher', 'Portrait of the piano teacher'),
    media: pictures('piano-teacher', ['Sheet music with pencil marks', 'A hand above the keys', 'A metronome on the piano']),
  },
  {
    slug: 'caretaker',
    name: 'The caretaker',
    role: 'Knows every step on the stairs',
    text: 'I know them by their feet. The third floor runs, the fifth floor rests. When somebody stops coming down, I go up.',
    portrait: portrait('caretaker', 'Portrait of the caretaker'),
    media: pictures('caretaker', ['A row of brass letter boxes', 'A bucket on a step', 'Keys on a board']),
  },
  {
    slug: 'metro-driver',
    name: 'The metro driver',
    role: 'Drives the last guests home',
    text: 'Tonight there is no last train. They get on with drums and shoes in their hands, and sing to my door. I am not allowed to sing back.',
    portrait: portrait('metro-driver', 'Portrait of the metro driver'),
    media: pictures('metro-driver', ['A lever and a round dial', 'The tunnel ahead', 'A cap on a hook']),
  },
];
