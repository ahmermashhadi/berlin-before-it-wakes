import { expect, test, type Page } from '@playwright/test';
import { contrastOf, inkOf, openStory, scrollToPosition } from './helpers.ts';

const level = async (page: Page) => {
  const dark = page.locator('[data-level="dark"]');
  return Number(await dark.evaluate((element) => getComputedStyle(element).opacity)) > 0.5 ? dark : page.locator('[data-level="light"]');
};

test('the clock says how far down the house the reader is', async ({ page }) => {
  await openStory(page, '/paris');
  for (const [at, name] of [[0.001, 'Roof'], [12, 'Second floor'], [25, 'Below']] as const) {
    await scrollToPosition(page, at);
    await expect(await level(page)).toHaveText(name);
    expect(await contrastOf(page, await level(page))).toBeGreaterThan(4.5);
  }
  await page.locator('[data-clock]').click();
  await page.locator('a[href="#1000"]').click();
  await expect(page.locator('[data-level="dark"]')).toHaveText('Sixth floor');
  await expect(page.locator('[data-level="dark"]')).toHaveCSS('opacity', '1');
});

test('the sun comes up over the roofs', async ({ page }) => {
  await openStory(page, '/paris');
  const morning = () => page.locator('[data-chapter="0510"] [data-after]').first().evaluate((picture) => Number(getComputedStyle(picture).opacity));
  await scrollToPosition(page, 0.5);
  expect(await morning()).toBe(0);
  await scrollToPosition(page, 1.75);
  await expect(page.locator('[data-clock] [data-ink="light"]')).toHaveCSS('opacity', '1');
  await scrollToPosition(page, 1.85);
  await expect(page.locator('[data-clock] [data-ink="dark"]')).toHaveCSS('opacity', '1');
  await expect(await inkOf(page)).toHaveText('05:54');
  await scrollToPosition(page, 2.45);
  expect(await morning()).toBe(1);
});

const sizes = [[1280, 800], [390, 844], [844, 390]] as const;
/** The box of every element, as it is drawn. */
const boxes = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) => all.map((one) => {
  const { left, top, right, bottom, width, height } = one.getBoundingClientRect();
  return { left, top, right, bottom, width, height, shown: Number(getComputedStyle(one).opacity) };
}));
const still = () => test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.describe('Zinc', () => {
  const laid = (page: Page) => page.locator('[data-sheet]').evaluateAll((all) => all.filter((sheet) => Number(getComputedStyle(sheet).opacity) === 1 && new DOMMatrix(getComputedStyle(sheet).transform).f === 0).length);

  test('every bit of scroll lays one more sheet, and takes it off again', async ({ page }) => {
    await openStory(page, '/paris');
    for (const [progress, count] of [[0.03, 0], [0.45, 9], [0.85, 18], [0.45, 9]] as const) {
      await scrollToPosition(page, 2.5 + 3 * progress);
      expect(await laid(page), `at ${progress}`).toBe(count);
    }
  });

  test('no board shows between the sheets', async ({ page }) => {
    for (const [width, height] of [...sizes, [3440, 1000], [320, 568]] as const) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      await scrollToPosition(page, 2.5 + 3 * 0.9);
      const all = await boxes(page, '[data-sheet]');
      expect(Math.min(...all.map(({ left }) => left))).toBeLessThanOrEqual(0);
      expect(Math.min(...all.map(({ top }) => top))).toBeLessThanOrEqual(0);
      expect(Math.max(...all.map(({ right }) => right))).toBeGreaterThanOrEqual(width);
      expect(Math.max(...all.map(({ bottom }) => bottom))).toBeGreaterThanOrEqual(height);
      for (const sheet of all) {
        if (sheet.right < width - 1) expect(all.some(({ left, top }) => Math.abs(left - sheet.right) <= 1 && Math.abs(top - sheet.top) <= 1)).toBe(true);
        if (sheet.bottom < height - 1) expect(all.some(({ left, top }) => Math.abs(top - sheet.bottom) <= 1 && Math.abs(left - sheet.left) <= 1)).toBe(true);
      }
    }
  });

  test('the sheets take the color of the sky', async ({ page }) => {
    await openStory(page, '/paris');
    const sky = async (progress: number) => {
      await scrollToPosition(page, 2.5 + 3 * progress);
      return (await boxes(page, '[data-reflection]'))[0]!.shown;
    };
    expect(Math.abs((await sky(0.2)) - (await sky(0.8)))).toBeGreaterThan(0.3);
  });

  test.describe('with reduced motion', () => {
    still();
    test('the roof is bare, half covered and finished', async ({ page }) => {
      await openStory(page, '/paris');
      for (const [progress, count] of [[0.1, 0], [0.5, 9], [0.9, 18]] as const) {
        await scrollToPosition(page, 2.5 + 3 * progress);
        expect(await laid(page)).toBe(count);
      }
      expect(await page.locator('[data-sheet]').evaluateAll((all) => new Set(all.map((sheet) => getComputedStyle(sheet).transform)).size)).toBe(1);
    });
  });
});

test.describe('Sixth floor', () => {
  const at = async (page: Page, progress: number) => {
    await scrollToPosition(page, 5.5 + 2.5 * progress);
    const [sun] = await boxes(page, '[data-sun]');
    return { x: (sun!.left + sun!.right) / 2, y: (sun!.top + sun!.bottom) / 2, shape: await page.locator('[data-sun]').evaluate((one) => getComputedStyle(one).transform) };
  };

  test('the square of sun walks across the room', async ({ page }) => {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      const walk = [];
      for (let progress = 0; progress <= 1; progress += 0.1) walk.push(await at(page, progress));
      walk.slice(1).forEach(({ x }, i) => expect(x).toBeGreaterThan(walk[i]!.x));
      expect(walk.at(-1)!.x - walk[0]!.x).toBeGreaterThan(width * 0.45);
      for (const { y } of walk) expect(y).toBeGreaterThan(height * 0.28);
      const slant = (matrix: string) => matrix.split(',').slice(0, 4).join();
      expect(slant(walk[1]!.shape)).not.toBe(slant(walk[9]!.shape));
    }
  });

  test.describe('with reduced motion', () => {
    still();
    test('the sun has a place in the morning and one at noon', async ({ page }) => {
      await openStory(page, '/paris');
      const places = new Set<number>();
      for (const progress of [0.05, 0.2, 0.35, 0.65, 0.8, 0.95]) places.add(Math.round((await at(page, progress)).x));
      expect(places.size).toBe(2);
    });
  });
});
