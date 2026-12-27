import { awake } from './chapters/awake/motion.ts';
import { bread } from './chapters/bread/motion.ts';
import { emptyStreet } from './chapters/empty/motion.ts';
import { firstTrain } from './chapters/first-train/motion.ts';
import { market } from './chapters/market/motion.ts';
import { sunrise } from './chapters/sunrise/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { startSound } from './lib/ambience.ts';
import { startClock } from './lib/clock-view.ts';
import { createStory } from './lib/story.ts';
import { observeVideos } from './lib/video.ts';

if (document.documentElement.classList.contains('story-on')) {
  const story = createStory();
  story.register('0400', emptyStreet);
  story.register('0420', firstTrain, { handover: 'none' });
  story.register('0445', market);
  story.register('0530', bread(story));
  story.register('0615', theEarly(story));
  story.register('0650', sunrise);
  story.register('0700', awake);
  startClock(story);
  startSound(story);
} else {
  // Too late: the reader already has the plain page, so leave it as it is.
  observeVideos(document.body);
}
