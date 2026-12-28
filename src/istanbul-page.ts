import { emptyStreet } from './chapters/empty/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { istanbul } from './content/istanbul/index.ts';
import { startPage } from './lib/start.ts';

startPage(istanbul, (story) => {
  story.register('1750', emptyStreet);
  story.register('0700', theEarly(story, istanbul));
  story.register('0740', emptyStreet);
});
