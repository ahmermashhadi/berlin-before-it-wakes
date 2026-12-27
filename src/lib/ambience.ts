import type { Chapter } from '../content/types.ts';
import { chapterAt } from './clock.ts';
import type { Story } from './story.ts';

/** Share of each chapter, at both ends, in which its sound meets its neighbor's. */
const MEETING = 0.1;

/** Volume of every chapter's sound. The values always add up to 1. */
export function gains(chapterIndex: number, progress: number, count: number): number[] {
  const all = Array<number>(count).fill(0);
  const toStart = chapterIndex === 0 ? 1 : Math.min(1, progress / MEETING);
  const toEnd = chapterIndex === count - 1 ? 1 : Math.min(1, (1 - progress) / MEETING);
  const own = 0.5 + 0.5 * Math.min(toStart, toEnd);
  all[chapterIndex] = own;
  if (own < 1) all[chapterIndex + (toStart < toEnd ? -1 : 1)] = 1 - own;
  return all;
}

export function startSound(story: Story, chapters: Chapter[]) {
  const button = document.querySelector<HTMLButtonElement>('[data-sound]')!;
  const labels = button.querySelectorAll<HTMLElement>('[data-ink]');
  let context: AudioContext | null = null;
  let master: GainNode;
  let on = false;
  let position = 0;
  const channels = new Map<number, GainNode>();

  async function addChannel(index: number, audio: AudioContext) {
    if (channels.has(index) || !chapters[index]) return;
    const channel = audio.createGain();
    channel.gain.value = 0;
    channel.connect(master);
    channels.set(index, channel);
    try {
      const response = await fetch(chapters[index].sound);
      if (!response.ok) return;
      const source = audio.createBufferSource();
      source.buffer = await audio.decodeAudioData(await response.arrayBuffer());
      source.loop = true;
      source.connect(channel);
      source.start();
    } catch {
      // A chapter without its sound stays silent.
    }
  }

  function mix() {
    if (!context || !on) return;
    const { chapter, progress } = chapterAt(position, chapters);
    const index = chapters.indexOf(chapter);
    for (const near of [index, index - 1, index + 1]) void addChannel(near, context);
    const volumes = gains(index, progress, chapters.length);
    for (const [i, channel] of channels) channel.gain.setTargetAtTime(volumes[i]!, context.currentTime, 0.12);
  }

  button.addEventListener('click', () => {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
    }
    on = !on;
    void context.resume();
    master.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, 0.15);
    button.setAttribute('aria-pressed', String(on));
    labels.forEach((label) => (label.textContent = on ? 'Sound on' : 'Sound off'));
    mix();
  });
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) void context.suspend();
    else if (on) void context.resume();
  });
  story.onPosition((now) => {
    position = now;
    mix();
  });
}
