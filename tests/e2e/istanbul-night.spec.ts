import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { contrastOf, openIstanbul, scrollToPosition } from './helpers.ts';

type Box = { left: number; right: number; top: number; bottom: number };
const boxes = (page: Page, selector: string): Promise<Box[]> =>
  page.locator(selector).evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })));
const shared = (a: Box, b: Box) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const area = (a: Box) => (a.right - a.left) * (a.bottom - a.top);
const opacities = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) => all.map((one) => Number(getComputedStyle(one).opacity)));
/** The letters of a text, not the box around them. */
const letters = (page: Page, selector: string): Promise<Box[]> =>
  page.locator(selector).evaluateAll((all) =>
    all.map((one) => {
      const range = document.createRange();
      range.selectNodeContents(one);
      const { left, right, top, bottom } = range.getBoundingClientRect();
      return { left, right, top, bottom };
    }),
  );
const sizes = [[1280, 800], [390, 844], [844, 390]] as const;

test.describe('the table', () => {
  const at = (progress: number) => 10 + 3 * progress;
  const scene = '[data-chapter="2115"]';
  const plates = `${scene} [data-plate]`;

  for (const [width, height] of [...sizes, [320, 568]] as const) {
    test(`eleven plates fill the table beside the words at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      const screen = { left: 0, top: 0, right: width, bottom: height };
      await scrollToPosition(page, at(0.05));
      const before = await boxes(page, plates);
      expect(before).toHaveLength(11);
      for (const plate of before) expect(shared(plate, screen)).toBe(0);

      await scrollToPosition(page, at(0.85));
      const full = await boxes(page, plates);
      const words = [...(await letters(page, `${scene} .words h2`)), ...(await letters(page, `${scene} [data-line]`))];
      const [time] = await boxes(page, '[data-clock] [data-ink="light"]');
      full.forEach((plate, i) => {
        expect(shared(plate, time!), `plate ${i} and the clock`).toBe(0);
        expect(shared(plate, screen), `plate ${i}`).toBeCloseTo(area(plate), 0);
        for (const other of full.slice(0, i)) expect(shared(plate, other) / area(plate)).toBeLessThan(0.05);
        for (const word of words) expect(shared(plate, word), `plate ${i} and the words`).toBe(0);
      });
      for (const progress of [0.2, 0.85]) {
        await scrollToPosition(page, at(progress));
        expect(await contrastOf(page, page.locator(`${scene} [data-line]`).nth(progress < 0.5 ? 0 : 1))).toBeGreaterThan(4.5);
        expect(await contrastOf(page, page.locator(`${scene} .words h2`))).toBeGreaterThan(4.5);
      }
    });
  }

  test('with reduced motion the plates fade in at their places', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openIstanbul(page);
    await scrollToPosition(page, at(0.05));
    const before = await boxes(page, plates);
    expect(Math.max(...(await opacities(page, plates)))).toBe(0);
    await scrollToPosition(page, at(0.85));
    expect(await boxes(page, plates)).toEqual(before);
    expect(Math.min(...(await opacities(page, plates)))).toBe(1);
    await context.close();
  });
});

test.describe('last boat', () => {
  const at = (progress: number) => 13 + 2 * progress;
  const scene = '[data-chapter="2330"]';
  const halves = async (page: Page) => (await letters(page, `${scene} :is([data-west], [data-east])`)) as [Box, Box];
  const gap = ([west, east]: [Box, Box], upright: boolean) => (upright ? east.top - west.bottom : east.left - west.right);

  for (const [width, height] of sizes) {
    test(`the sentence drifts apart like two shores at ${width}x${height}`, async ({ page }) => {
      const upright = height > width;
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      for (const progress of [0.1, 0.35]) {
        await scrollToPosition(page, at(progress));
        expect(gap(await halves(page), upright)).toBeLessThan(60);
      }
      await scrollToPosition(page, at(0.89));
      const apart = await halves(page);
      expect(gap(apart, upright)).toBeGreaterThan((upright ? height : width) * 0.4);
      for (const half of apart) expect([half.left >= 0, half.right <= width, half.top >= 0, half.bottom <= height]).toEqual([true, true, true, true]);
      const [title] = await letters(page, `${scene} .words h2`);
      const [time] = await boxes(page, '[data-clock] [data-ink="light"]');
      for (const half of apart) expect([shared(half, title!), shared(half, time!)]).toEqual([0, 0]);
      for (const progress of [0.1, 0.6]) {
        await scrollToPosition(page, at(progress));
        for (const part of ['.words h2', '[data-west]', '[data-east]']) expect(await contrastOf(page, page.locator(`${scene} ${part}`)), `${part} at ${progress}`).toBeGreaterThan(4.5);
      }
    });
  }

  test('it is one sentence to a screen reader', async ({ page }) => {
    await openIstanbul(page);
    await scrollToPosition(page, at(0.8));
    await expect(page.locator(`${scene} [data-line]`)).toHaveText('After this one, you live where you are.');
    await expect(page.locator(`${scene} [data-line]`)).toHaveCount(1);
  });

  test('with reduced motion the sentence does not move', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openIstanbul(page);
    await scrollToPosition(page, at(0.1));
    const before = await halves(page);
    await scrollToPosition(page, at(0.85));
    expect(await halves(page)).toEqual(before);
    await context.close();
  });
});

test.describe('the strait', () => {
  const at = (progress: number) => 15 + 3 * progress;
  const scene = '[data-chapter="0200"]';
  const ship = async (page: Page) => (await boxes(page, `${scene} [data-ship]`))[0]!;

  for (const [width, height] of [[1280, 800], [390, 844], [3440, 1000]] as const) {
    test(`a ship covers the whole screen and is gone again at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      const brightness = async () => {
        await page.evaluate(() => Promise.all([...document.querySelectorAll<HTMLImageElement>('.stage[data-visible="true"] img')].map((image) => image.decode())));
        const { channels } = await sharp(await page.screenshot()).removeAlpha().stats();
        return channels.reduce((sum, channel) => sum + channel.mean, 0) / 3;
      };
      // Without the white letters, which stay as they are.
      await page.addStyleTag({ content: '.words * { color: transparent !important; }' });
      await scrollToPosition(page, at(0.02));
      expect((await ship(page)).left).toBeGreaterThanOrEqual(width);
      const before = await brightness();
      await scrollToPosition(page, at(0.5));
      const [hull] = await boxes(page, `${scene} [data-hull]`);
      expect([hull!.left <= 0, hull!.right >= width, hull!.top <= 0, hull!.bottom >= height]).toEqual([true, true, true, true]);
      expect(await brightness()).toBeLessThan(before / 3);
      const lights = (await boxes(page, `${scene} [data-light]`)).filter((light) => light.left >= 0 && light.right <= width && light.top >= 0 && light.bottom <= height);
      expect(lights.length).toBeGreaterThanOrEqual(4);
      await scrollToPosition(page, at(0.98));
      expect((await ship(page)).right).toBeLessThanOrEqual(0);
    });
  }

  test('it moves evenly', async ({ page }) => {
    await openIstanbul(page);
    const seen: number[] = [];
    for (const progress of [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
      await scrollToPosition(page, at(progress));
      seen.push((await ship(page)).left);
    }
    const steps = seen.slice(1).map((left, i) => seen[i]! - left);
    for (const step of steps) expect(Math.abs(step / steps[0]! - 1)).toBeLessThan(0.01);
  });

  for (const [width, height] of sizes) {
    test(`the words stay readable while it passes at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      for (const progress of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        await scrollToPosition(page, at(progress));
        for (const part of ['h2', 'p']) expect(await contrastOf(page, page.locator(`${scene} .words ${part}`)), `${part} at ${progress}`).toBeGreaterThan(4.5);
      }
    });
  }

  test('with reduced motion before, during and after fade into each other', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openIstanbul(page);
    const places = new Set<string>();
    const shown: number[] = [];
    for (const progress of [0.05, 0.3, 0.5, 0.7, 0.92]) {
      await scrollToPosition(page, at(progress));
      places.add(JSON.stringify(await ship(page)));
      shown.push(...(await opacities(page, `${scene} [data-ship]`)));
    }
    expect(places.size).toBe(1);
    expect([shown[0], shown[2], shown[4]]).toEqual([0, 1, 0]);
    await context.close();
  });
});

test.describe('soup', () => {
  const at = (progress: number) => 18 + 3 * progress;
  const scene = '[data-chapter="0340"]';
  /** The fog at a point of the screen: that of the patch whose middle is nearest. */
  const fogAt = (page: Page, x: number, y: number) =>
    page.locator(`${scene} [data-fog]`).evaluateAll(
      (all, [x, y]) => {
        const away = (one: Element) => {
          const { left, top, width, height } = one.getBoundingClientRect();
          return Math.hypot(left + width / 2 - x!, top + height / 2 - y!);
        };
        return Number(getComputedStyle(all.reduce((best, one) => (away(one) < away(best) ? one : best))).opacity);
      },
      [x, y],
    );

  test('a mouse wipes the glass, and it fogs again', async ({ page }) => {
    await openIstanbul(page);
    await scrollToPosition(page, at(0.15));
    expect(await fogAt(page, 640, 300)).toBe(1);
    await page.mouse.move(400, 300);
    await page.mouse.move(880, 300, { steps: 3 });
    for (const x of [440, 640, 840]) expect(await fogAt(page, x, 300)).toBeLessThan(0.2);
    expect(await fogAt(page, 20, 20)).toBeGreaterThan(0.8);
    await page.waitForTimeout(5000);
    expect(await fogAt(page, 640, 300)).toBeGreaterThan(0.6);
    await expect.poll(() => fogAt(page, 640, 300), { timeout: 4000 }).toBe(1);
  });

  test('a finger wipes it and still scrolls the page', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await openIstanbul(page);
    await scrollToPosition(page, at(0.05));
    const from = await page.evaluate(() => scrollY);
    const session = await context.newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y: number) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
    await touch('touchStart', 500);
    for (let y = 480; y >= 250; y -= 23) await touch('touchMove', y);
    expect(await fogAt(page, 200, 350)).toBeLessThan(0.2);
    expect(await fogAt(page, 10, 10)).toBeGreaterThan(0.8);
    await touch('touchEnd', 250);
    expect((await page.evaluate(() => scrollY)) - from).toBeGreaterThan(190);
    await context.close();
  });

  test('scrolling alone clears it from the middle, and back again', async ({ page }) => {
    await openIstanbul(page);
    const all = () => opacities(page, `${scene} [data-fog]`);
    await scrollToPosition(page, at(0.1));
    expect(await all()).toHaveLength(84);
    expect(Math.min(...(await all()))).toBe(1);
    await scrollToPosition(page, at(0.42));
    expect(await fogAt(page, 640, 400)).toBeLessThan(await fogAt(page, 10, 10));
    await scrollToPosition(page, at(0.8));
    expect(Math.max(...(await all()))).toBeLessThan(0.1);
    await scrollToPosition(page, at(0.1));
    expect(Math.min(...(await all()))).toBe(1);
  });

  for (const [width, height] of sizes) {
    test(`words are readable through fog and glass at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      for (const progress of [0.1, 0.4, 0.62, 0.9]) {
        await scrollToPosition(page, at(progress));
        for (const text of [page.locator(`${scene} .words h2`), page.locator(`${scene} [data-line]`).nth(progress < 0.5 ? 0 : 1)]) expect(await contrastOf(page, text), `at ${progress}`).toBeGreaterThan(4.5);
      }
    });
  }

  test('with reduced motion the fog fades once and the cursor does nothing', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openIstanbul(page);
    await scrollToPosition(page, at(0.1));
    await page.mouse.move(400, 300);
    await page.mouse.move(880, 300, { steps: 5 });
    expect(await fogAt(page, 640, 300)).toBe(1);
    expect(await opacities(page, `${scene} [data-glass]`)).toEqual([1]);
    await scrollToPosition(page, at(0.8));
    expect(await opacities(page, `${scene} [data-glass]`)).toEqual([0]);
    await context.close();
  });
});
