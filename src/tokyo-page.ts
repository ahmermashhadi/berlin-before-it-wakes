import { almost } from './chapters/almost/motion.ts';
import { emptyStreet } from './chapters/empty/motion.ts';
import { firstBoat } from './chapters/first-boat/motion.ts';
import { lastTrain } from './chapters/last-train/motion.ts';
import { oneLight } from './chapters/one-light/motion.ts';
import { signs } from './chapters/signs/motion.ts';
import { sixSeats } from './chapters/six-seats/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { theFlashlight } from './chapters/the-flashlight/motion.ts';
import { umbrellas } from './chapters/umbrellas/motion.ts';
import { tokyo } from './content/tokyo/index.ts';
import { startPage } from './lib/start.ts';
import { together } from './lib/story.ts';

startPage(tokyo, (story) => {
  story.register('1520', emptyStreet);
  story.register('1730', umbrellas);
  story.register('1850', signs);
  story.register('2010', sixSeats);
  story.register('2230', almost);
  story.register('0030', lastTrain);
  story.register('0210', oneLight);
  story.register('0400', theFlashlight);
  story.register('0420', together(firstBoat, theEarly(story, tokyo)));
  story.register('0450', emptyStreet);
});
