import { awake } from './chapters/awake/motion.ts';
import { bread } from './chapters/bread/motion.ts';
import { emptyStreet } from './chapters/empty/motion.ts';
import { firstTrain } from './chapters/first-train/motion.ts';
import { market } from './chapters/market/motion.ts';
import { sunrise } from './chapters/sunrise/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { berlin } from './content/berlin/index.ts';
import { startPage } from './lib/start.ts';

startPage(berlin, (story) => {
  story.register('0400', emptyStreet);
  story.register('0420', firstTrain, { handover: 'none' });
  story.register('0445', market);
  story.register('0530', bread(story));
  story.register('0615', theEarly(story, berlin));
  story.register('0650', sunrise({ to: 'day' }));
  story.register('0700', awake);
});
