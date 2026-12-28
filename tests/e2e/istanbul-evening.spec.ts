import { expect, test, type Page } from '@playwright/test';
import { inkOf, contrastOf, openIstanbul, scrollToPosition } from './helpers.ts';

const box = async (page: Page, part: string) => (await page.locator(part).first().boundingBox())!;

test.describe('the crossing', () => {
  const at = (progress: number) => 2.5 + 4 * progress;
  const scene = '[data-chapter="1820"]';

  test('one shore sinks and the other rises', async ({ page }) => {
    await openIstanbul(page);
    const widths = async (progress: number) => {
      await scrollToPosition(page, at(progress));
      return { behind: (await box(page, `${scene} [data-behind]`)).width, ahead: (await box(page, `${scene} [data-ahead]`)).width };
    };
    const early = await widths(0.1);
    const middle = await widths(0.5);
    const late = await widths(0.92);
    expect(late.behind).toBeLessThan(early.behind * 0.45);
    expect(late.ahead).toBeGreaterThan(early.ahead * 2.2);
    expect(middle.behind + middle.ahead).toBeLessThan(1280 * 0.9);
  });

  test('both shores stay on the horizon, and the railing stays with the reader', async ({ page }) => {
    await openIstanbul(page);
    const seen: number[][] = [];
    for (const progress of [0.1, 0.4, 0.7, 0.95]) {
      await scrollToPosition(page, at(progress));
      const [behind, ahead, rail] = [await box(page, `${scene} [data-behind]`), await box(page, `${scene} [data-ahead]`), await box(page, `${scene} [data-rail]`)];
      expect(Math.abs(behind.y + behind.height - (ahead.y + ahead.height))).toBeLessThan(2);
      seen.push([behind.y + behind.height, rail.y]);
    }
    for (const row of [0, 1]) expect(Math.max(...seen.map((all) => all[row]!)) - Math.min(...seen.map((all) => all[row]!))).toBeLessThan(12.5);
  });

  for (const [width, height] of [[1280, 800], [390, 844], [844, 390]] as const) {
    test(`words are readable while the light turns, at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      for (const progress of [0.1, 0.4, 0.44, 0.46, 0.48, 0.49, 0.51, 0.52, 0.54, 0.56, 0.62, 0.95]) {
        await scrollToPosition(page, at(progress));
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(350); // The ground under the words has changed.
        expect(await contrastOf(page, await inkOf(page)), `clock at ${progress}`).toBeGreaterThan(4.5);
        const line = page.locator(`${scene} .words p`).nth(progress < 0.5 ? 0 : 1);
        for (const text of [page.locator(`${scene} .words h2`), line]) expect(await contrastOf(page, text), `at ${progress}`).toBeGreaterThan(4.5);
      }
    });
  }

  test('a gull comes to the cursor', async ({ page }) => {
    await openIstanbul(page);
    await scrollToPosition(page, at(0.3));
    await page.mouse.move(500, 200);
    await page.mouse.move(520, 220);
    const away = async () => {
      const { x, y, width, height } = await box(page, `${scene} [data-gull="near"]`);
      return Math.hypot(x + width / 2 - 520, y + height / 2 - 220);
    };
    await expect.poll(away).toBeLessThan(160);
  });

  test('with reduced motion three still views take turns', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openIstanbul(page);
    const seen: string[] = [];
    for (const progress of [0.05, 0.2, 0.5, 0.8, 0.95]) {
      await scrollToPosition(page, at(progress));
      seen.push(await page.locator(scene).evaluate((chapter) => ['behind', 'ahead', 'rail'].map((part) => getComputedStyle(chapter.querySelector(`[data-${part}]`)!).transform).join()));
    }
    expect(new Set(seen).size).toBe(1);
    const shown = async (progress: number) => {
      await scrollToPosition(page, at(progress));
      return page.locator(scene).evaluate((chapter) => ['behind', 'ahead'].map((part) => Number(getComputedStyle(chapter.querySelector(`[data-${part}]`)!).opacity)));
    };
    expect(await shown(0.05)).toEqual([1, 0]);
    expect(await shown(0.5)).toEqual([0, 0]);
    expect(await shown(0.95)).toEqual([0, 1]);
    await context.close();
  });
});

test.describe('the lines', () => {
  const at = (progress: number) => 6.5 + 3.5 * progress;
  const scene = '[data-chapter="1945"]';
  const running = (page: Page) => page.locator(`${scene} [data-cord]`).evaluateAll((all) => all.map((cord) => cord.getAnimations().length));

  for (const [width, height] of [[1280, 800], [390, 844], [3440, 1000]] as const) {
    test(`the view sinks from the railing into the water at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      for (const [progress, part] of [[0.05, 'railing'], [0.5, 'deck'], [0.95, 'water']] as const) {
        await scrollToPosition(page, at(progress));
        const { y, height: tall } = await box(page, `${scene} [data-part="${part}"]`);
        expect(y).toBeLessThan(height / 2);
        expect(y + tall).toBeGreaterThan(height / 2);
      }
      for (let progress = 0.05; progress < 1; progress += 0.1) {
        await scrollToPosition(page, at(progress));
        const column = await box(page, `${scene} [data-depths]`);
        expect([column.x <= 0, column.x + column.width >= width, column.y <= 0.5, column.y + column.height >= height - 0.5]).toEqual([true, true, true, true]);
        for (const cord of await page.locator(`${scene} [data-cord]`).evaluateAll((all) => all.map((one) => { const { top, bottom } = one.getBoundingClientRect(); return [top, bottom]; }))) {
          expect(cord[0]).toBeLessThanOrEqual(0.5);
          expect(cord[1]).toBeGreaterThanOrEqual(height - 1);
        }
      }
    });
  }

  test('a line that the cursor crosses trembles once and settles', async ({ page }) => {
    await openIstanbul(page);
    await scrollToPosition(page, at(0.1));
    const { x } = await box(page, `${scene} [data-cord="4"]`);
    await page.mouse.move(x - 30, 300);
    await page.mouse.move(x + 30, 300);
    await expect.poll(async () => (await running(page))[4]).toBe(1);
    await page.mouse.move(x - 30, 300);
    await page.mouse.move(x + 30, 300);
    expect((await running(page))[4]).toBeLessThanOrEqual(1);
    await expect.poll(async () => Math.max(...(await running(page))), { timeout: 2500 }).toBe(0);
  });

  test('by touch the lines tremble in turn while the page moves', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await openIstanbul(page);
    await scrollToPosition(page, at(0.1));
    await scrollToPosition(page, at(0.2));
    expect(Math.max(...(await running(page)))).toBe(1);
    await expect.poll(async () => Math.max(...(await running(page))), { timeout: 2500 }).toBe(0);
    await context.close();
  });

  for (const [width, height] of [[1280, 800], [390, 844], [844, 390]] as const) {
    test(`words are readable at every depth at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      for (const progress of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        await scrollToPosition(page, at(progress));
        await page.waitForLoadState('networkidle');
        for (const text of ['h2', 'p']) expect(await contrastOf(page, page.locator(`${scene} .words ${text}`).first()), `${text} at ${progress}`).toBeGreaterThan(4.5);
      }
    });
  }

  test('with reduced motion three still depths take turns', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openIstanbul(page);
    for (const [i, progress] of [0.05, 0.5, 0.95].entries()) {
      await scrollToPosition(page, at(progress));
      const parts = await page.locator(`${scene} [data-part]`).evaluateAll((all) => all.map((part) => [part.getBoundingClientRect().y, Number(getComputedStyle(part).opacity)]));
      expect(parts.every(([y]) => y === 0)).toBe(true);
      expect(parts.findLastIndex(([, opacity]) => opacity === 1)).toBe(i);
    }
    expect(Math.max(...(await running(page)))).toBe(0);
    await context.close();
  });
});
