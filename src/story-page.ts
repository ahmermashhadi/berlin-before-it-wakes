import { emptyStreet } from './chapters/empty/motion.ts';
import { firstTrain } from './chapters/first-train/motion.ts';
import { market } from './chapters/market/motion.ts';
import { startClock } from './lib/clock-view.ts';
import { createStory } from './lib/story.ts';

const story = createStory();
story.register('0400', emptyStreet);
story.register('0420', firstTrain, { handover: 'none' });
story.register('0445', market);
startClock(story);
