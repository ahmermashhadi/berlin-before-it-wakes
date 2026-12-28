import { expect, test, type Page } from '@playwright/test';
import { openStory, scrollToPosition } from './helpers.ts';

const isFrame = (url: string) => /\/bread\/(desktop|phone)\//.test(url);

function watchFrames(page: Page) {
  const urls = new Set<string>();
  page.on('request', (request) => isFrame(request.url()) && urls.add(new URL(request.url()).pathname));
  return urls;
}

/** Average brightness in 24 columns across the hands, enough to tell one frame from another. */
const sample = (page: Page) =>
  page.locator('[data-frames]').evaluate((canvas: HTMLCanvasElement) => {
    const { data, width, height } = canvas.getContext('2d')!.getImageData(0, canvas.height * 0.5, canvas.width, 40);
    const columns = Array.from({ length: 24 }, (_, column) => {
      let sum = 0;
      for (let y = 0; y < height; y++) sum += data[(y * width + Math.floor(((column + 0.5) / 24) * width)) * 4]!;
      return sum / height;
    });
    return { columns, alpha: data[3] };
  });
const difference = (a: number[], b: number[]) => Math.max(...a.map((value, i) => Math.abs(value - b[i]!)));

test('frames load one chapter ahead, not at the start', async ({ page }) => {
  const frames = watchFrames(page);
  await openStory(page);
  await page.waitForLoadState('networkidle');
  expect(frames.size).toBe(0);
  await scrollToPosition(page, 4.5);
  await expect.poll(() => frames.size, { timeout: 8000 }).toBe(120);
});

test('scrolling moves the hands forward and back', async ({ page }) => {
  await openStory(page, '/berlin#0530');
  await expect(page.locator('[data-frames]')).toHaveAttribute('data-loaded', '120', { timeout: 8000 });
  await scrollToPosition(page, 9);
  const first = await sample(page);
  expect(first.alpha).toBe(255);
  await scrollToPosition(page, 9.6);
  expect(difference((await sample(page)).columns, first.columns)).toBeGreaterThan(20);
  await scrollToPosition(page, 9);
  expect(difference((await sample(page)).columns, first.columns)).toBeLessThan(4);
});

test('a lit window grows until it fills the screen', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 7.05);
  const small = (await page.locator('[data-bakery]').boundingBox())!;
  expect(small.width).toBeLessThan(1280 * 0.35);
  await scrollToPosition(page, 8.1);
  const full = (await page.locator('[data-bakery]').boundingBox())!;
  expect(full.width).toBeCloseTo(1280, 0);
});

test('the picture is drawn at full sharpness', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 9);
  await expect.poll(() => page.locator('[data-frames]').evaluate((canvas: HTMLCanvasElement) => canvas.width / canvas.clientWidth)).toBeGreaterThanOrEqual(1);
});

test('missing frames never leave the canvas blank', async ({ page }) => {
  await page.route(isFrameRoute, (route) => {
    const number = Number(route.request().url().match(/(\d+)\.webp/)![1]);
    return number % 2 ? route.abort() : route.continue();
  });
  await openStory(page, '/berlin#0530');
  await page.waitForLoadState('networkidle');
  for (const position of [8.5, 9.01, 9.02, 9.03, 10.4]) {
    await scrollToPosition(page, position);
    expect((await sample(page)).alpha).toBe(255);
  }
});
const isFrameRoute = (url: URL) => isFrame(url.pathname);

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 700 }, hasTouch: true, isMobile: true });

  test('only the small set is requested', async ({ page }) => {
    const frames = watchFrames(page);
    await openStory(page, '/berlin#0530');
    await expect.poll(() => frames.size, { timeout: 8000 }).toBe(60);
    expect([...frames].every((url) => url.includes('/phone/'))).toBe(true);
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('three still pictures replace the frames', async ({ page }) => {
    const frames = watchFrames(page);
    await openStory(page, '/berlin#0530');
    await page.waitForLoadState('networkidle');
    expect(frames.size).toBe(3);
    const shown = () => page.locator('[data-still]').evaluateAll((stills) => stills.map((still) => Number(getComputedStyle(still).opacity)));
    await scrollToPosition(page, 7.3);
    expect(await shown()).toEqual([1, 0, 0]);
    await scrollToPosition(page, 10.6);
    expect((await shown())[2]).toBe(1);
  });
});
