import { carp } from './chapters/carp/motion.ts';
import { emptyStreet } from './chapters/empty/motion.ts';
import { lampsByHand } from './chapters/lamps-by-hand/motion.ts';
import { lateSun } from './chapters/late-sun/motion.ts';
import { snow } from './chapters/snow/motion.ts';
import { strings } from './chapters/strings/motion.ts';
import { theBridge } from './chapters/the-bridge/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { theHour } from './chapters/the-hour/motion.ts';
import { prague } from './content/prague/index.ts';
import { startPage } from './lib/start.ts';

startPage(prague, (story) => {
  story.register('0640', emptyStreet);
  story.register('0710', theBridge);
  story.register('0750', lateSun);
  story.register('0855', theHour);
  story.register('1100', strings);
  story.register('1330', snow);
  story.register('1545', lampsByHand);
  story.register('1800', carp);
  story.register('2030', theEarly(story, prague));
  story.register('2330', emptyStreet);
});
