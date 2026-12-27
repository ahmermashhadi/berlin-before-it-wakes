import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion } from '../../lib/story.ts';

/** The ball touches the first and the last word at these shares of the chapter. */
const FIRST = 0.1;
const LAST = 0.8;
/** How long a word takes to land again. */
const FALL = 0.1;
/** Highest jump of a word, and the room it may use in all, in letter heights. The lines are 0.5 apart. */
const JUMP = 0.26;
const ROOM = 0.46;

type Point = { x: number; y: number };

/** A ball hops along the sentence and knocks up each word it touches. */
export function tapeBall(stage: HTMLElement): ChapterMotion {
  const sentence = stage.querySelector<HTMLElement>('[data-sentence]')!;
  if (prefersReducedMotion()) {
    return {
      update: (progress) => void (sentence.style.opacity = String(clamp((progress - 0.02) / 0.12))),
      destroy() {},
    };
  }

  const ball = stage.querySelector<HTMLElement>('[data-ball]')!;
  const words = [...stage.querySelectorAll<HTMLElement>('[data-word]')];
  const touches = words.map((_, i) => FIRST + ((LAST - FIRST) * i) / (words.length - 1));
  let size = 0;
  let turns: number[] = [];
  /** Where the ball comes from, the top of every word, and where it flies to. */
  let stops: Point[] = [];
  let shown = 0;

  function measure() {
    size = parseFloat(getComputedStyle(sentence).fontSize);
    const tops = words.map((word): Point => ({ x: word.offsetLeft + word.offsetWidth / 2, y: word.offsetTop }));
    stops = [{ x: -innerWidth * 0.2, y: tops[0]!.y }, ...tops, { x: innerWidth * 1.1, y: tops.at(-1)!.y - innerHeight * 0.5 }];
    // A long word turns less, because its ends move further.
    turns = words.map((word) => Math.min(8, (Math.asin(Math.min(1, (2 * (ROOM - JUMP) * size) / word.offsetWidth)) * 180) / Math.PI));
  }

  function update(progress: number) {
    shown = progress;
    if (!size) return;
    words.forEach((word, i) => {
      const since = clamp((progress - touches[i]!) / FALL);
      const up = Math.sin(since * Math.PI);
      word.style.transform = `translateY(${-up * JUMP * size}px) rotate(${up * turns[i]! * (i % 2 ? 1 : -1)}deg)`;
    });
    const times = [0, ...touches, 1];
    const next = Math.max(1, times.findIndex((at) => progress <= at));
    const [from, to] = [stops[next - 1]!, stops[next]!];
    const way = clamp((progress - times[next - 1]!) / (times[next]! - times[next - 1]!));
    const hop = 4 * way * (1 - way) * size * 0.9;
    // It lies on top of the word, half its own height above.
    ball.style.transform = `translate(${from.x + (to.x - from.x) * way}px, ${from.y + (to.y - from.y) * way - hop - size * 0.12}px) rotate(${progress * 2400}deg)`;
  }

  // Also runs when the scene appears and when its typeface arrives.
  const sizes = new ResizeObserver(() => {
    if (!sentence.offsetWidth) return;
    measure();
    update(shown);
  });
  sizes.observe(sentence);

  return { update, destroy: () => sizes.disconnect() };
}
