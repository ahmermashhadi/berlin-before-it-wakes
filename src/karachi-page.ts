import { burnsRoad } from './chapters/burns-road/motion.ts';
import { chai } from './chapters/chai/motion.ts';
import { beginAgain } from './chapters/empty/again.ts';
import { emptyStreet } from './chapters/empty/motion.ts';
import { market } from './chapters/market/motion.ts';
import { sunrise } from './chapters/sunrise/motion.ts';
import { tapeBall } from './chapters/tape-ball/motion.ts';
import { theBride } from './chapters/the-bride/motion.ts';
import { theCall } from './chapters/the-call/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { whiteHeat } from './chapters/white-heat/motion.ts';
import { karachi } from './content/karachi/index.ts';
import { startPage } from './lib/start.ts';

startPage(karachi, (story) => {
  story.register('0445', emptyStreet);
  story.register('0508', theCall);
  story.register('0525', market);
  story.register('0542', chai(story, { start: 8, screens: 2.5 }));
  story.register('0612', sunrise({ to: 'day' }));
  story.register('0800', theBride);
  story.register('1100', whiteHeat({ from: 660, to: 990 }));
  story.register('1630', tapeBall);
  story.register('1820', sunrise({ to: 'night' }));
  story.register('2100', burnsRoad);
  story.register('0100', theEarly(story, karachi));
  story.register('again', emptyStreet);
  beginAgain(story, karachi);
});
