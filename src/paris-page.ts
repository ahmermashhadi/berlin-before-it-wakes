import { below } from './chapters/below/motion.ts';
import { emptyStreet } from './chapters/empty/motion.ts';
import { swifts } from './chapters/roofs/swifts.ts';
import { secondFloor } from './chapters/second-floor/motion.ts';
import { shutters } from './chapters/shutters/motion.ts';
import { sixthFloor } from './chapters/sixth-floor/motion.ts';
import { stairs } from './chapters/stairs/motion.ts';
import { terrace } from './chapters/terrace/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { wholeHouse } from './chapters/whole-house/motion.ts';
import { zinc } from './chapters/zinc/motion.ts';
import { paris } from './content/paris/index.ts';
import { dawn } from './lib/dawn.ts';
import { startPage } from './lib/start.ts';
import { together } from './lib/story.ts';

startPage(paris, (story) => {
  story.register('0510', together(emptyStreet, dawn({ at: 0.72 }), swifts));
  story.register('0730', zinc);
  story.register('1000', sixthFloor);
  story.register('1230', shutters);
  story.register('1500', secondFloor);
  story.register('1730', stairs);
  story.register('1930', terrace);
  story.register('2140', together(dawn({ at: 0.5, to: 'night' }), theEarly(story, paris)));
  story.register('0030', below);
  story.register('0130', together(emptyStreet, wholeHouse));
});
