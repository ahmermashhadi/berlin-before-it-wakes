import { expect, test, type Browser, type Page } from '@playwright/test';
import { openStory, scrollToPosition } from './helpers.ts';

const open = (page: Page) => openStory(page, '/prague');
const boxes = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, right, top, bottom, width, height }) => ({ left, right, top, bottom, width, height, x: left + width / 2, y: top + height / 2 })));
const opacities = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) => all.map((one) => Number(getComputedStyle(one).opacity)));
const calm = async (browser: Browser, baseURL: string | undefined, look: (page: Page) => Promise<void>) => {
  const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await open(page);
  await look(page);
  await context.close();
};
const sizes = [[1280, 800], [390, 844], [844, 390]] as const;
/** The letters of the words that show, not the boxes around them. */
const words = (page: Page, scene: string) =>
  page.locator(`${scene} .words :is(h2, [data-line])`).evaluateAll((all) =>
    all
      .filter((one) => Number(getComputedStyle(one).opacity) > 0.5)
      .map((one) => {
        const range = document.createRange();
        range.selectNodeContents(one);
        const { left, right, top, bottom } = range.getBoundingClientRect();
        return { left, right, top, bottom };
      }),
  );
type Box = { left: number; right: number; top: number; bottom: number };
const apart = (a: Box, b: Box) => a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom;

test.describe('the bridge', () => {
  const at = (progress: number) => 2.5 + 3.5 * progress;
  const statues = '[data-chapter="0710"] [data-statue]';

  for (const [width, height] of sizes) {
    test(`statues come out of the fog on both sides at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const sides = new Set<string>();
      for (const progress of [0.1, 0.3, 0.5, 0.7, 0.95]) {
        await scrollToPosition(page, at(progress));
        const shown = await opacities(page, statues);
        const seen = (await boxes(page, `${statues} img`)).filter((one, i) => shown[i]! > 0.5 && one.right > 0 && one.left < width);
        expect(seen.length, `at ${progress}`).toBeGreaterThan(0);
        for (const one of seen) sides.add(one.x < width / 2 ? 'left' : 'right');
      }
      expect(sides.size).toBe(2);
    });
  }
});

test.describe('the hour', () => {
  const at = (progress: number) => 8.5 + 3.5 * progress;
  const scene = '[data-chapter="0855"]';

  test('the windows open when the clock strikes nine, and twelve figures pass', async ({ page }) => {
    await open(page);
    const shutter = async () => (await boxes(page, `${scene} [data-shutter]`)).map((one) => one.width);
    const figures = async () => (await boxes(page, `${scene} [data-figures]`))[0]!.left;
    await scrollToPosition(page, at(0.3));
    const [shut, start] = [await shutter(), await figures()];
    await scrollToPosition(page, at(0.6));
    for (const [i, width] of (await shutter()).entries()) expect(width).toBeLessThan(shut[i]! * 0.3);
    expect(await figures()).not.toBeCloseTo(start, 0);
    await scrollToPosition(page, at(0.99));
    expect(await shutter()).toEqual(shut);
  });

  test('rings and hands turn with the scroll', async ({ page }) => {
    await open(page);
    const turns = () => page.locator(`${scene} [data-turn]`).evaluateAll((all) => all.map((one) => (one as HTMLElement).style.transform));
    await scrollToPosition(page, at(0.2));
    const before = await turns();
    expect(before).toHaveLength(3);
    await scrollToPosition(page, at(0.7));
    for (const [i, turn] of (await turns()).entries()) expect(turn).not.toBe(before[i]);
  });

  for (const [width, height] of [...sizes, [320, 568]] as const) {
    test(`the whole clock stands beside the words and the time at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const [time] = await boxes(page, '[data-clock] [data-ink="dark"]');
      for (const progress of [0.2, 0.8]) {
        await scrollToPosition(page, at(progress));
        for (const part of await boxes(page, `${scene} :is([data-face], [data-window-of-clock])`)) {
          expect([part.left >= 0, part.right <= width, part.top >= 0, part.bottom <= height]).toEqual([true, true, true, true]);
          for (const other of [time!, ...(await words(page, scene))]) expect(apart(part, other)).toBe(true);
        }
      }
    });
  }
});

test.describe('strings', () => {
  const at = (progress: number) => 12 + 3 * progress;
  const scene = '[data-chapter="1100"]';

  for (const [width, height] of [...sizes, [320, 568]] as const) {
    test(`the puppet stands up beside the words at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const head = async (progress: number) => {
        await scrollToPosition(page, at(progress));
        return (await boxes(page, `${scene} [data-part="head"]`))[0]!;
      };
      const [low, high] = [await head(0.03), await head(0.8)];
      expect(high.y).toBeLessThan(low.y - height * 0.12);
      expect([high.left >= 0, high.right <= width, high.top >= 0]).toEqual([true, true, true]);
      for (const other of [...(await words(page, scene)), (await boxes(page, '[data-clock] [data-ink="light"]'))[0]!]) expect(apart(high, other)).toBe(true);
    });
  }

  test('its hand follows the cursor', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.7));
    const hands = () => boxes(page, `${scene} [data-hand]`);
    const [before] = [await hands()];
    await page.mouse.move(1100, 200);
    await page.mouse.move(1240, 90, { steps: 3 });
    await expect.poll(async () => before[1]!.y - (await hands())[1]!.y).toBeGreaterThan(40);
  });
});

test.describe('snow', () => {
  const at = (progress: number) => 15 + 2.5 * progress;
  const scene = '[data-chapter="1330"]';

  test('the roofs turn white, and the wind follows the cursor', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.1));
    expect((await opacities(page, `${scene} [data-after]`))[0]).toBeLessThan(0.15);
    await scrollToPosition(page, at(0.85));
    expect((await opacities(page, `${scene} [data-after]`))[0]).toBe(1);
    const wind = () => boxes(page, `${scene} [data-wind]`);
    await page.mouse.move(640, 300);
    await page.waitForTimeout(900);
    const calmAir = await wind();
    expect(calmAir).toHaveLength(3);
    await page.mouse.move(1200, 300, { steps: 3 });
    await expect.poll(async () => (await wind())[2]!.left - calmAir[2]!.left).toBeGreaterThan(40);
    const blown = await wind();
    expect(blown[0]!.left - calmAir[0]!.left).toBeLessThan(blown[2]!.left - calmAir[2]!.left);
  });

  test('with reduced motion no flake falls', async ({ browser, baseURL }) => {
    await calm(browser, baseURL, async (page) => {
      await scrollToPosition(page, at(0.85));
      await expect(page.locator(`${scene} [data-wind]`).first()).toBeHidden();
      expect((await opacities(page, `${scene} [data-after]`))[0]).toBe(1);
    });
  });
});

test.describe('lamps by hand', () => {
  const at = (progress: number) => 17.5 + 3.5 * progress;
  const scene = '[data-chapter="1545"]';

  for (const [width, height] of sizes) {
    test(`a lamp comes on when the lamplighter has reached it at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      for (const progress of [0.03, 0.25, 0.5, 0.75, 0.95]) {
        await scrollToPosition(page, at(progress));
        const [walker] = await boxes(page, `${scene} [data-walker]`);
        const lamps = await boxes(page, `${scene} [data-lamp]`);
        const lit = await page.locator(`${scene} [data-lamp]`).evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.lit === 'true'));
        expect(lamps).toHaveLength(6);
        lamps.forEach((lamp, i) => expect(lit[i], `lamp ${i} at ${progress}`).toBe(walker!.x >= lamp.x));
      }
      const [walker] = await boxes(page, `${scene} [data-walker]`);
      expect(walker!.x).toBeGreaterThan(0);
    });
  }

  test('the light turns at sunset', async ({ page }) => {
    await open(page);
    const light = () => page.locator(`${scene} .stage`).getAttribute('data-light');
    await scrollToPosition(page, at(0.48));
    expect(await light()).toBe('day');
    await scrollToPosition(page, at(0.52));
    expect(await light()).toBe('night');
  });

  test('with reduced motion the lamplighter stands still', async ({ browser, baseURL }) => {
    await calm(browser, baseURL, async (page) => {
      await scrollToPosition(page, at(0.1));
      const before = await boxes(page, `${scene} [data-walker]`);
      await scrollToPosition(page, at(0.9));
      expect(await boxes(page, `${scene} [data-walker]`)).toEqual(before);
      await expect(page.locator(`${scene} [data-lamp][data-lit="true"]`)).toHaveCount(6);
    });
  });
});

test.describe('carp', () => {
  const at = (progress: number) => 21 + 3 * progress;
  const fish = '[data-chapter="1800"] [data-carp]';

  test('they swim by themselves, and only while they are seen', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.3));
    const before = await boxes(page, fish);
    expect(before.length).toBeGreaterThan(5);
    await page.waitForTimeout(500);
    const after = await boxes(page, fish);
    expect(Math.hypot(after[0]!.x - before[0]!.x, after[0]!.y - before[0]!.y)).toBeGreaterThan(5);
  });

  test('they flee from the cursor', async ({ page }) => {
    await open(page);
    await scrollToPosition(page, at(0.3));
    const [pond] = await boxes(page, '[data-chapter="1800"] [data-pond]');
    await page.mouse.move(pond!.x + 40, pond!.y);
    await page.mouse.move(pond!.x, pond!.y, { steps: 3 });
    await page.waitForTimeout(900);
    for (const one of await boxes(page, fish)) expect(Math.hypot(one.x - pond!.x, one.y - pond!.y)).toBeGreaterThan(pond!.width * 0.14);
  });

  test('with reduced motion they rest', async ({ browser, baseURL }) => {
    await calm(browser, baseURL, async (page) => {
      await scrollToPosition(page, at(0.2));
      const before = await boxes(page, fish);
      await scrollToPosition(page, at(0.8));
      expect(await boxes(page, fish)).toEqual(before);
    });
  });
});
