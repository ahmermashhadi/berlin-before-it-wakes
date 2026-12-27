import { expect, test } from '@playwright/test';
import { openStory, scrollToPosition } from './helpers.ts';

test('flowers drift at different speeds', async ({ page }) => {
  await openStory(page);
  const tops = () => page.locator('[data-item]').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
  await scrollToPosition(page, 5);
  const before = await tops();
  await scrollToPosition(page, 6);
  const moved = (await tops()).map((top, i) => before[i]! - top);
  expect(moved.length).toBeGreaterThanOrEqual(8);
  expect(Math.min(...moved)).toBeGreaterThan(0);
  expect(Math.abs(moved[0]! - moved[1]!)).toBeGreaterThan(40);
});

test('every picture passes through the screen', async ({ page }) => {
  await openStory(page);
  const seen = new Set<number>();
  for (let position = 4; position <= 6.8; position += 0.2) {
    await scrollToPosition(page, position);
    const visible = await page.locator('[data-item]').evaluateAll((items) =>
      items.flatMap((item, i) => {
        const box = item.getBoundingClientRect();
        return Math.min(box.bottom, innerHeight) - Math.max(box.top, 0) > box.height * 0.6 ? [i] : [];
      }),
    );
    visible.forEach((i) => seen.add(i));
  }
  expect(seen.size).toBe(9);
});

test('clips play only while their chapter is on screen', async ({ page }) => {
  await openStory(page);
  // Placeholders are still pictures, so put a clip in and record what the page asks of it.
  await page.evaluate(() => {
    const clip = document.createElement('video');
    clip.muted = true;
    const log: string[] = ((window as any).clipLog = []);
    clip.play = async () => void log.push('play');
    clip.pause = () => void log.push('pause');
    document.querySelector('[data-item] .lift')!.replaceChildren(clip);
  });
  const last = () => page.evaluate(() => (window as any).clipLog.at(-1));
  await scrollToPosition(page, 4.4);
  await expect.poll(last).toBe('play');
  await scrollToPosition(page, 12);
  await expect.poll(last).toBe('pause');
});

test('fits a small phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await openStory(page);
  await scrollToPosition(page, 5.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
