import type { Chapter } from '../content/types.ts';

/** Positions are measured in screen heights from the top of the story. */

export const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));

const endMinute = (chapters: Chapter[], index: number): number =>
  chapters[index + 1]?.startMinute ?? chapters[index]!.pace?.at(-1)![1] ?? chapters[index]!.startMinute;

export function chapterAt(position: number, chapters: Chapter[]): { chapter: Chapter; progress: number } {
  let start = 0;
  for (const chapter of chapters) {
    if (position < start + chapter.screens) return { chapter, progress: clamp((position - start) / chapter.screens) };
    start += chapter.screens;
  }
  return { chapter: chapters.at(-1)!, progress: 1 };
}

const paceOf = (chapters: Chapter[], index: number): [progress: number, minute: number][] =>
  chapters[index]!.pace ?? [[0, chapters[index]!.startMinute], [1, endMinute(chapters, index)]];

/** Follows a line of points, sorted by the first value of each. */
function along(points: [number, number][], value: number): number {
  const next = Math.max(1, points.findIndex(([at]) => value <= at));
  const [fromX, fromY] = points[next - 1]!;
  const [toX, toY] = points[next]!;
  return toX === fromX ? fromY : fromY + (toY - fromY) * clamp((value - fromX) / (toX - fromX));
}

export function minuteAt(position: number, chapters: Chapter[]): number {
  const { chapter, progress } = chapterAt(position, chapters);
  return along(paceOf(chapters, chapters.indexOf(chapter)), progress);
}

export function positionAt(minute: number, chapters: Chapter[]): number {
  let start = 0;
  for (const [index, chapter] of chapters.entries()) {
    if (minute < endMinute(chapters, index)) {
      const byMinute = paceOf(chapters, index).map(([progress, at]): [number, number] => [at, progress]);
      return start + chapter.screens * along(byMinute, minute);
    }
    if (index === chapters.length - 1) break;
    start += chapter.screens;
  }
  return start;
}

export function formatMinute(minute: number): string {
  const whole = Math.floor(minute) % (24 * 60);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}
