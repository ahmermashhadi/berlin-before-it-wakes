export type Media = { kind: 'image' | 'video'; src: string; alt: string; poster?: string };
export type ChapterId = '0400' | '0420' | '0445' | '0530' | '0615' | '0650' | '0700';
export type Chapter = {
  id: ChapterId;
  slug: string;
  title: string;
  startMinute: number;
  /** Scroll length, in screen heights. */
  screens: number;
  lines: string[];
  media: Media[];
  /** Street ambience, looped. */
  sound: string;
};

const image = (src: string, alt: string): Media => ({ kind: 'image', src: `/media/${src}.webp`, alt });

export const chapters: Chapter[] = [
  {
    id: '0400',
    slug: 'empty',
    sound: '/media/sound/empty.wav',
    title: 'Empty',
    startMinute: 240,
    screens: 2.5,
    lines: ['Nobody is looking at the city.', 'The lamps burn anyway.', 'Somewhere, one person is already up.'],
    media: [
      image('empty/sky', ''),
      image('empty/far', ''),
      image('empty/houses', 'A dark row of Berlin apartment houses'),
      image('empty/street', 'A gas lamp on an empty street'),
    ],
  },
  {
    id: '0420',
    slug: 'first-train',
    sound: '/media/sound/first-train.wav',
    title: 'First train',
    startMinute: 260,
    screens: 1.5,
    lines: ['The first train is for people who carry keys.'],
    media: [
      image('first-train/viaduct', 'Raised railway tracks at night'),
      image('first-train/train', 'A yellow train passing close by'),
    ],
  },
  {
    id: '0445',
    slug: 'market',
    sound: '/media/sound/market.wav',
    title: 'Market',
    startMinute: 285,
    screens: 3,
    lines: ['Color arrives by truck.', 'By five, half of it is sold.'],
    media: [
      image('market/01', 'Red flowers in crates'),
      image('market/02', 'Yellow flowers under a work lamp'),
      image('market/03', 'White flowers wrapped in paper'),
      image('market/04', 'Pink flowers stacked on a cart'),
      image('market/05', 'Orange flowers seen from above'),
      image('market/06', 'Violet flowers in a bucket'),
      image('market/07', 'Pale flowers on wet concrete'),
      image('market/08', 'Red and yellow flowers side by side'),
      image('market/09', 'Green stems tied in bundles'),
    ],
  },
  {
    id: '0530',
    slug: 'bread',
    sound: '/media/sound/bread.wav',
    title: 'Bread',
    startMinute: 330,
    screens: 4,
    lines: ['One window is warm.', 'Fold. Turn. Press.', 'The city will eat this without knowing whose hands.'],
    media: [image('bread/facade', 'A dark house front with one lit window')],
  },
  {
    id: '0615',
    slug: 'the-early',
    sound: '/media/sound/the-early.wav',
    title: 'The early',
    startMinute: 375,
    screens: 3,
    lines: ['Four people who were here first.'],
    media: [],
  },
  {
    id: '0650',
    slug: 'sunrise',
    sound: '/media/sound/sunrise.wav',
    title: 'Sunrise',
    startMinute: 410,
    screens: 2.5,
    lines: ['Ten minutes that belong to nobody.', 'Then the lamps go out.'],
    media: [
      image('sunrise/night', 'A brick bridge with two towers over the river, before dawn'),
      image('sunrise/day', 'The same bridge at sunrise'),
    ],
  },
  {
    id: '0700',
    slug: 'awake',
    sound: '/media/sound/awake.wav',
    title: 'Awake',
    startMinute: 420,
    screens: 1.5,
    lines: ['Good morning. You just missed them.'],
    media: [
      image('awake/01', 'A full platform'),
      image('awake/02', 'People crossing a street'),
      image('awake/03', 'Bicycles in a row'),
      image('awake/04', 'A crowded train'),
    ],
  },
];

export const bread = {
  desktop: { count: 120, width: 1600, height: 900, path: '/media/bread/desktop' },
  phone: { count: 60, width: 800, height: 1000, path: '/media/bread/phone' },
  stills: [0, 0.5, 1],
};

export const credits = {
  heading: 'Made in Berlin, before breakfast.',
  text: 'A story told between 04:00 and 07:00.',
  link: 'About this story',
};
