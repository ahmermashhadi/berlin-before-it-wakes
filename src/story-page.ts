import { bread } from './chapters/bread/motion.ts';
import { emptyStreet } from './chapters/empty/motion.ts';
import { firstTrain } from './chapters/first-train/motion.ts';
import { market } from './chapters/market/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { startClock } from './lib/clock-view.ts';
import { createStory } from './lib/story.ts';

const story = createStory();
story.register('0400', emptyStreet);
story.register('0420', firstTrain, { handover: 'none' });
story.register('0445', market);
story.register('0530', bread(story));
story.register('0615', theEarly(story));
startClock(story);
