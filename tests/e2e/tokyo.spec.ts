import { expect, test, type Page } from '@playwright/test';
import { openStory, scrollToPosition } from './helpers.ts';

const open = (page: Page) => openStory(page, '/tokyo');
const boxes = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, right, top, bottom, width, height }) => ({ left, right, top, bottom, width, height, x: left + width / 2, y: top + height / 2 })));
const opacities = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) => all.map((one) => Number(getComputedStyle(one).opacity)));
const calm = async (browser: import('@playwright/test').Browser, baseURL: string | undefined, look: (page: Page) => Promise<void>) => {
  const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await open(page);
  await look(page);
  await context.close();
};

test.describe('umbrellas', () => {
  const at = (progress: number) => 2.5 + 3.5 * progress;
  const all = '[data-chapter="1730"] [data-umbrella]';

  for (const [width, height] of [[1280, 800], [390, 844], [844, 390]] as const) {
    test(`two crowds pass through each other at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await scrollToPosition(page, at(0.02));
      const before = await boxes(page, all);
      const middle = before.filter((one) => one.x > width * 0.3 && one.x < width * 0.7);
      expect(middle).toEqual([]);
      expect(before.some((one) => one.x < width / 2 && one.right > 0)).toBe(true);
      expect(before.some((one) => one.x > width / 2 && one.left < width)).toBe(true);
      await scrollToPosition(page, at(0.5));
      expect((await boxes(page, all)).filter((one) => one.x > 0 && one.x < width).length).toBeGreaterThan(10);
      await scrollToPosition(page, at(1) - 0.01);
      const after = await boxes(page, all);
      before.forEach((one, i) => expect(one.x < width / 2).toBe(after[i]!.x > width / 2));
    });
  }

  test('an umbrella steps aside for the cursor, and comes back', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.5));
    const domes = `${all} [data-dome]`;
    const before = await boxes(page, domes);
    const chosen = before.findIndex((one) => one.x > 300 && one.x < 980 && one.y > 200 && one.y < 500);
    const { x, y } = before[chosen]!;
    await page.mouse.move(x + 10, y + 100);
    await page.mouse.move(x + 10, y);
    const away = async () => {
      const now = (await boxes(page, domes))[chosen]!;
      return Math.hypot(now.x - x, now.y - y);
    };
    await expect.poll(away).toBeGreaterThan(25);
    await page.mouse.move(5, 795);
    await expect.poll(away).toBeLessThan(2);
  });

  test('with reduced motion there are three still moments', async ({ browser, baseURL }) => {
    await calm(browser, baseURL, async (page) => {
      const seen = new Set<string>();
      for (const progress of [0.05, 0.15, 0.25, 0.45, 0.55, 0.75, 0.9]) {
        await scrollToPosition(page, at(progress));
        seen.add(JSON.stringify((await boxes(page, all)).map((one) => Math.round(one.x))));
      }
      expect(seen.size).toBe(3);
    });
  });
});

test.describe('signs', () => {
  const at = (progress: number) => 6 + 3.5 * progress;
  const scene = '[data-chapter="1850"]';

  test('signs come on one by one, each with its reflection, and go off on the way back', async ({ page }) => {
    await open(page);
    const lit = async (progress: number) => {
      await scrollToPosition(page, at(progress));
      return [await page.locator(`${scene} .signs:not(.mirror) [data-sign][data-lit="true"]`).count(), await page.locator(`${scene} .mirror [data-sign][data-lit="true"]`).count()];
    };
    expect(await lit(0.05)).toEqual([0, 0]);
    const [some, mirrored] = await lit(0.5);
    expect(some).toBeGreaterThan(0);
    expect(some).toBeLessThan(6);
    expect(mirrored).toBe(some);
    expect(await lit(0.9)).toEqual([6, 6]);
    expect(await lit(0.05)).toEqual([0, 0]);
  });

  for (const [width, height] of [[1280, 800], [390, 844], [844, 390], [320, 568]] as const) {
    test(`all six signs are on the screen, beside the clock and the words, at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await scrollToPosition(page, at(0.9));
      const signs = await boxes(page, `${scene} .signs:not(.mirror) [data-sign]`);
      expect(signs).toHaveLength(6);
      const [time] = await boxes(page, '[data-clock] [data-ink="light"]');
      const words = await page.locator(`${scene} .words :is(h2, [data-line]:last-child)`).evaluateAll((all) =>
        all.map((one) => {
          const range = document.createRange();
          range.selectNodeContents(one);
          const { left, right, top, bottom } = range.getBoundingClientRect();
          return { left, right, top, bottom };
        }),
      );
      signs.forEach((sign, i) => {
        expect([sign.left >= 0, sign.right <= width, sign.top >= 0], `sign ${i}`).toEqual([true, true, true]);
        for (const other of [time!, ...words, ...signs.slice(0, i)]) expect(sign.right <= other.left || sign.left >= other.right || sign.bottom <= other.top || sign.top >= other.bottom, `sign ${i} stands alone`).toBe(true);
      });
    });
  }
});

test.describe('six seats', () => {
  const at = (progress: number) => 9.5 + 3 * progress;
  const cloths = '[data-chapter="2010"] [data-cloth]';

  test('the cloth hangs closed, and the scroll parts it', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.08));
    const closed = await boxes(page, cloths);
    expect(closed[0]!.left).toBeLessThanOrEqual(0);
    expect(closed.at(-1)!.right).toBeGreaterThanOrEqual(1280);
    closed.slice(1).forEach((cloth, i) => expect(cloth.left).toBeLessThanOrEqual(closed[i]!.right + 1));
    await scrollToPosition(page, at(0.8));
    const parted = await boxes(page, cloths);
    expect(parted.filter((cloth) => cloth.right > 300 && cloth.left < 980)).toEqual([]);
  });

  test('a hand moves the cloth before the scroll does', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.08));
    const before = await boxes(page, cloths);
    await page.mouse.move(500, 200);
    await page.mouse.move(640, 220, { steps: 4 });
    await expect.poll(async () => Math.max(...(await boxes(page, cloths)).map((cloth, i) => Math.abs(cloth.x - before[i]!.x)))).toBeGreaterThan(20);
    await page.mouse.move(640, 795);
    await expect.poll(async () => Math.max(...(await boxes(page, cloths)).map((cloth, i) => Math.abs(cloth.x - before[i]!.x)))).toBeLessThan(2);
  });

  test('with reduced motion the cloth fades', async ({ browser, baseURL }) => {
    await calm(browser, baseURL, async (page) => {
      const curtain = '[data-chapter="2010"] [data-curtain]';
      await scrollToPosition(page, at(0.08));
      const before = await boxes(page, cloths);
      expect(await opacities(page, curtain)).toEqual([1]);
      await scrollToPosition(page, at(0.8));
      expect(await opacities(page, curtain)).toEqual([0]);
      expect(await boxes(page, cloths)).toEqual(before);
    });
  });
});

test.describe('almost', () => {
  const at = (progress: number) => 12.5 + 2.5 * progress;
  const scene = '[data-chapter="2230"]';

  for (const [width, height] of [[1280, 800], [390, 844], [844, 390]] as const) {
    test(`the claw lifts the cat and loses it at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const cat = async (progress: number) => {
        await scrollToPosition(page, at(progress));
        return (await boxes(page, `${scene} [data-cat]`))[0]!;
      };
      const before = await cat(0.1);
      const held = await cat(0.6);
      const [claw] = await boxes(page, `${scene} [data-claw]`);
      expect(held.y).toBeLessThan(before.y - height * 0.12);
      expect(Math.abs(held.x - claw!.x)).toBeLessThan(held.width / 2);
      expect(held.top).toBeGreaterThan(0);
      const after = await cat(0.95);
      expect(Math.abs(after.y - before.y)).toBeLessThan(height * 0.05);
      expect(Math.abs(after.x - before.x)).toBeGreaterThan(before.width * 0.3);
      expect([after.left >= 0, after.right <= width]).toEqual([true, true]);
    });
  }
});

test.describe('last train', () => {
  const at = (progress: number) => 15 + 3 * progress;
  const scene = '[data-chapter="0030"]';
  const doors = `${scene} [data-door]`;

  for (const [width, height] of [[1280, 800], [390, 844], [844, 390]] as const) {
    test(`the doors shut before the train leaves at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await scrollToPosition(page, at(0.1));
      const [left, right] = await boxes(page, doors);
      expect(right!.left - left!.right).toBeGreaterThan(width * 0.8);
      const [platform] = await boxes(page, `${scene} [data-platform]`);
      await scrollToPosition(page, at(0.52));
      const [shutLeft, shutRight] = await boxes(page, doors);
      expect(Math.abs(shutRight!.left - shutLeft!.right)).toBeLessThan(2);
      expect((await boxes(page, `${scene} [data-platform]`))[0]!.left).toBeCloseTo(platform!.left, 0);
      await scrollToPosition(page, at(0.95));
      expect((await boxes(page, `${scene} [data-platform]`))[0]!.right).toBeLessThanOrEqual(0);
      const [city] = await boxes(page, `${scene} [data-city-lights]`);
      expect([city!.left <= 0, city!.right >= width]).toEqual([true, true]);
    });
  }
});

test.describe('one light', () => {
  const at = (progress: number) => 18 + 3.5 * progress;
  const views = '[data-chapter="0210"] [data-view]';

  test('the view falls from the whole city to one machine without a gap', async ({ page }) => {
    await open(page);
    for (let progress = 0; progress <= 1; progress += 0.05) {
      await scrollToPosition(page, at(Math.min(progress, 0.998)));
      const [sizes, seen] = [await boxes(page, views), await opacities(page, views)];
      // Something solid always fills the whole screen.
      expect(sizes.some((view, i) => seen[i] === 1 && view.left <= 0 && view.right >= 1280 && view.top <= 0 && view.bottom >= 800), `at ${progress}`).toBe(true);
    }
    expect((await opacities(page, views)).at(-1)).toBe(1);
  });

  test('it only ever goes closer', async ({ page }) => {
    await open(page);
    let last = 0;
    for (const progress of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]) {
      await scrollToPosition(page, at(progress));
      const { width } = (await boxes(page, views)).at(-1)!;
      expect(width).toBeGreaterThan(last);
      last = width;
    }
  });

  test('with reduced motion four pictures fade into each other', async ({ browser, baseURL }) => {
    await calm(browser, baseURL, async (page) => {
      await scrollToPosition(page, at(0.05));
      const before = await boxes(page, views);
      expect(await opacities(page, views)).toEqual([1, 0, 0, 0]);
      await scrollToPosition(page, at(0.95));
      expect(await boxes(page, views)).toEqual(before);
      expect((await opacities(page, views)).at(-1)).toBe(1);
    });
  });
});

test.describe('the flashlight', () => {
  const at = (progress: number) => 21.5 + 2.5 * progress;
  const beam = '[data-chapter="0400"] [data-beam]';
  const where = async (page: Page) => (await boxes(page, beam))[0]!;

  test('it searches by itself, and the lit fish stay where the dark ones are', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.1));
    const before = await where(page);
    await scrollToPosition(page, at(0.6));
    const after = await where(page);
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(200);
    const [dark, lit] = [await boxes(page, '[data-chapter="0400"] [data-dark]'), await boxes(page, '[data-chapter="0400"] [data-lit-hall]')];
    expect(Math.abs(dark[0]!.left - lit[0]!.left) + Math.abs(dark[0]!.top - lit[0]!.top)).toBeLessThan(1);
  });

  test('the cursor takes the light', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.3));
    await page.mouse.move(900, 250);
    await page.mouse.move(1000, 260, { steps: 3 });
    await expect.poll(async () => Math.hypot((await where(page)).x - 1000, (await where(page)).y - 260)).toBeLessThan(4);
  });

  test('with reduced motion it stands still, and changes its place once', async ({ browser, baseURL }) => {
    await calm(browser, baseURL, async (page) => {
      const seen = new Set<string>();
      for (const progress of [0.05, 0.2, 0.4, 0.6, 0.8, 0.95]) {
        await scrollToPosition(page, at(progress));
        const { x, y } = await where(page);
        seen.add(`${Math.round(x)} ${Math.round(y)}`);
      }
      expect(seen.size).toBe(2);
    });
  });
});

test('the light on the platform turns at sunrise', async ({ page }) => {
  await open(page);
  const light = () => page.locator('[data-chapter="0420"] .stage').getAttribute('data-light');
  await scrollToPosition(page, 24 + 4 * 0.58);
  expect(await light()).toBe('night');
  await scrollToPosition(page, 24 + 4 * 0.62);
  expect(await light()).toBe('day');
});
