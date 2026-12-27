import type { Chapter } from '../content/chapters.ts';

/** Positions are measured in screen heights from the top of the story. */

export const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));

const endMinute = (chapters: Chapter[], index: number): number =>
  chapters[index + 1]?.startMinute ?? chapters[index]!.startMinute;

export function chapterAt(position: number, chapters: Chapter[]): { chapter: Chapter; progress: number } {
  let start = 0;
  for (const chapter of chapters) {
    if (position < start + chapter.screens) return { chapter, progress: clamp((position - start) / chapter.screens) };
    start += chapter.screens;
  }
  return { chapter: chapters.at(-1)!, progress: 1 };
}

export function minuteAt(position: number, chapters: Chapter[]): number {
  const { chapter, progress } = chapterAt(position, chapters);
  return chapter.startMinute + (endMinute(chapters, chapters.indexOf(chapter)) - chapter.startMinute) * progress;
}

export function positionAt(minute: number, chapters: Chapter[]): number {
  let start = 0;
  for (const [index, chapter] of chapters.entries()) {
    const end = endMinute(chapters, index);
    if (minute < end) return start + chapter.screens * clamp((minute - chapter.startMinute) / (end - chapter.startMinute));
    if (index === chapters.length - 1) break;
    start += chapter.screens;
  }
  return start;
}

export function formatMinute(minute: number): string {
  const whole = Math.floor(minute);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}
