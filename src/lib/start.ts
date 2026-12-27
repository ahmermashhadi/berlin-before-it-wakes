import type { City } from '../content/types.ts';
import { startSound } from './ambience.ts';
import { startClock } from './clock-view.ts';
import { startLight } from './light.ts';
import { startNow } from './now.ts';
import { createStory, type Story } from './story.ts';
import { observeVideos } from './video.ts';

/** Starts a city's story, or leaves the plain page if the reader already has it. */
export function startPage(city: City, register: (story: Story) => void) {
  if (!document.documentElement.classList.contains('story-on')) {
    observeVideos(document.body);
    return;
  }
  const story = createStory(city.chapters);
  register(story);
  startClock(story, city);
  startLight(story, city);
  startSound(story, city.chapters);
  startNow(story, city);
}
