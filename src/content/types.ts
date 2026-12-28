export type Media = { kind: 'image' | 'video'; src: string; alt: string; poster?: string };

/** What the words and the light around a chapter have to suit. */
export type Tone = 'night' | 'day' | 'noon' | 'bulbs' | 'turning';

export type Chapter = {
  /** Also the address of the chapter: /karachi#0508 */
  id: string;
  slug: string;
  title: string;
  /** Minutes since midnight of the first day. A story that runs past midnight keeps counting. */
  startMinute: number;
  /** Scroll length, in screen heights. */
  screens: number;
  lines: string[];
  media: Media[];
  /** Street ambience, looped. */
  sound: string;
  /** 'night' when left out. */
  tone?: Tone;
  /** Where in the house the chapter plays. Shown below the clock. */
  level?: string;
  /** Where the clock is at which share of the chapter. Even when left out. */
  pace?: [progress: number, minute: number][];
};

export type Person = { slug: string; name: string; role: string; text: string; portrait: Media; media: Media[] };

/** Windows in the opening street, in percent of the picture. */
export type WindowBox = [left: number, top: number, width: number, height: number];

/** The minutes between which the page changes to day or night. */
export type Turn = { from: number; to: number; into: 'day' | 'night' };

/** In degrees, north and east. */
export type Place = { latitude: number; longitude: number };

export type City = {
  id: 'berlin' | 'karachi' | 'istanbul' | 'tokyo' | 'prague' | 'paris';
  name: string;
  /** Address of the city's story, and the beginning of its people's. */
  path: '/berlin' | '/karachi' | '/istanbul' | '/tokyo' | '/prague' | '/paris';
  title: string;
  description: string;
  /** Shown under the title. */
  hint: string;
  chapters: Chapter[];
  people: Person[];
  /** Id of the chapter that shows the people. */
  peopleChapter: string;
  turns: Turn[];
  windows: WindowBox[];
  credits: { heading: string; text: string; link: string };
  timeZone: string;
  place: Place;
};

export const nextPerson = (people: Person[], slug: string): Person =>
  people[(people.findIndex((person) => person.slug === slug) + 1) % people.length]!;
