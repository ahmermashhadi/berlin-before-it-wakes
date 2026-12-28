import { emptyStreet } from './chapters/empty/motion.ts';
import { theCrossing } from './chapters/the-crossing/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { theLines } from './chapters/the-lines/motion.ts';
import { istanbul } from './content/istanbul/index.ts';
import { startPage } from './lib/start.ts';

startPage(istanbul, (story) => {
  story.register('1750', emptyStreet);
  story.register('1820', theCrossing);
  story.register('1945', theLines);
  story.register('0700', theEarly(story, istanbul));
  story.register('0740', emptyStreet);
});
