import { emptyStreet } from './chapters/empty/motion.ts';
import { swifts } from './chapters/roofs/swifts.ts';
import { sixthFloor } from './chapters/sixth-floor/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { zinc } from './chapters/zinc/motion.ts';
import { paris } from './content/paris/index.ts';
import { dawn } from './lib/dawn.ts';
import { startPage } from './lib/start.ts';
import { together } from './lib/story.ts';

startPage(paris, (story) => {
  story.register('0510', together(emptyStreet, dawn({ at: 0.72 }), swifts));
  story.register('0730', zinc);
  story.register('1000', sixthFloor);
  story.register('2140', theEarly(story, paris));
  story.register('0130', emptyStreet);
});
