import { emptyStreet } from './chapters/empty/motion.ts';
import { sunrise } from './chapters/sunrise/motion.ts';
import { theCall } from './chapters/the-call/motion.ts';
import { theEarly } from './chapters/the-early/motion.ts';
import { karachi } from './content/karachi/index.ts';
import { startPage } from './lib/start.ts';

startPage(karachi, (story) => {
  story.register('0445', emptyStreet);
  story.register('0508', theCall);
  story.register('0612', sunrise({ to: 'day' }));
  story.register('1820', sunrise({ to: 'night' }));
  story.register('0100', theEarly(story, karachi));
  story.register('again', emptyStreet);
});
