import { emptyStreet } from './chapters/empty/motion.ts';
import { firstBoat } from './chapters/first-boat/motion.ts';
import { lastBoat } from './chapters/last-boat/motion.ts';
import { rings } from './chapters/rings/motion.ts';
import { soup } from './chapters/soup/motion.ts';
import { theCrossing } from './chapters/the-crossing/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { theLines } from './chapters/the-lines/motion.ts';
import { theStrait } from './chapters/the-strait/motion.ts';
import { theTable } from './chapters/the-table/motion.ts';
import { istanbul } from './content/istanbul/index.ts';
import { startPage } from './lib/start.ts';
import { together } from './lib/story.ts';

startPage(istanbul, (story) => {
  story.register('1750', emptyStreet);
  story.register('1820', theCrossing);
  story.register('1945', theLines);
  story.register('2115', theTable);
  story.register('2330', lastBoat);
  story.register('0200', theStrait);
  story.register('0340', soup);
  story.register('0520', rings);
  story.register('0700', together(firstBoat, theEarly(story, istanbul)));
  story.register('0740', emptyStreet);
});
