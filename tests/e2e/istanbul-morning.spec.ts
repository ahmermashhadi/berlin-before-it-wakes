import { expect, test, type Page } from '@playwright/test';
import { clock, contrastOf, openIstanbul, scrollToPosition } from './helpers.ts';

const sizes = [[1280, 800], [390, 844], [844, 390]] as const;
const rects = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })));

test.describe('rings', () => {
  const at = (progress: number) => 21 + 2.5 * progress;
  const scene = '[data-chapter="0520"]';
  const rings = `${scene} [data-ring]`;

  for (const [width, height] of [...sizes, [320, 568]] as const) {
    test(`sixteen rings become a tower beside the words at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      await scrollToPosition(page, at(0.05));
      const before = await rects(page, rings);
      expect(before).toHaveLength(16);
      for (const ring of before) expect(ring.bottom).toBeLessThanOrEqual(0);

      await scrollToPosition(page, at(0.9));
      const tower = await rects(page, rings);
      const [time] = await rects(page, '[data-clock] [data-ink="light"]');
      const words = await page.locator(`${scene} [data-line]`).evaluate((line) => {
        const range = document.createRange();
        range.selectNodeContents(line);
        const { right, top } = range.getBoundingClientRect();
        return { right, top };
      });
      tower.forEach((ring, i) => {
        if (i) expect(ring.top).toBeLessThan(tower[i - 1]!.top);
        expect([ring.left >= 0, ring.right <= width, ring.top >= 0, ring.bottom <= height], `ring ${i}`).toEqual([true, true, true, true]);
        expect(ring.left >= words.right || ring.bottom <= words.top, `ring ${i} beside the words`).toBe(true);
        expect(ring.right <= time!.left || ring.top >= time!.bottom, `ring ${i} beside the clock`).toBe(true);
      });
      for (const text of ['h2', 'p']) expect(await contrastOf(page, page.locator(`${scene} .words ${text}`))).toBeGreaterThan(4.5);
    });
  }

  test('with reduced motion the finished tower fades in', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await openIstanbul(page);
    const shown = () => page.locator(`${scene} [data-tower]`).evaluate((tower) => Number(getComputedStyle(tower).opacity));
    await scrollToPosition(page, at(0.05));
    const before = await rects(page, rings);
    expect(await shown()).toBe(0);
    await scrollToPosition(page, at(0.9));
    expect(await rects(page, rings)).toEqual(before);
    expect(await shown()).toBe(1);
    await context.close();
  });
});

test.describe('first boat', () => {
  const at = (progress: number) => 23.5 + 4 * progress;
  const scene = '[data-chapter="0700"]';

  test('the light turns at sunrise', async ({ page }) => {
    await openIstanbul(page);
    const light = () => page.locator(`${scene} .stage`).getAttribute('data-light');
    await scrollToPosition(page, at(0.59));
    expect([await clock(page).textContent(), await light()]).toEqual(['07:16', 'night']);
    await scrollToPosition(page, at(0.62));
    expect([await clock(page).textContent(), await light()]).toEqual(['07:17', 'day']);
  });

  for (const [width, height] of [...sizes, [320, 568]] as const) {
    test(`names and words are readable before, during and after sunrise at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      for (const progress of [0.1, 0.55, 0.6, 0.65, 0.93]) {
        await scrollToPosition(page, at(progress));
        await page.waitForTimeout(700); // The cards have arrived, and the ground has changed.
        for (const part of ['.words h2', '.words p', '.card-name', '.card-role']) {
          const text = page.locator(`${scene} ${part}`).first();
          if (await text.isVisible()) expect(await contrastOf(page, text), `${part} at ${progress}`).toBeGreaterThan(4.5);
        }
      }
    });
  }

  for (const [width, height] of [[1280, 800], [1366, 700], [1366, 600], [1280, 580], [1024, 520], [844, 390], [568, 320]] as const) {
    test(`the cards end above the words at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openIstanbul(page);
      await scrollToPosition(page, at(0.8));
      await page.waitForTimeout(700);
      const words = await page.locator(`${scene} .words h2`).evaluate((title) => {
        const range = document.createRange();
        range.selectNodeContents(title);
        return range.getBoundingClientRect().top;
      });
      const [time] = await rects(page, '[data-clock] [data-ink="dark"]');
      const cards = await rects(page, `${scene} .card`);
      expect(cards).toHaveLength(4);
      for (const card of cards) {
        expect(card.bottom).toBeLessThanOrEqual(words);
        expect(card.right <= time!.left || card.top >= time!.bottom).toBe(true);
      }
      for (const part of ['h2', 'p']) expect(await contrastOf(page, page.locator(`${scene} .words ${part}`))).toBeGreaterThan(4.5);
    });
  }

  test('a card opens its person, and Escape leads back to it', async ({ page }) => {
    await openIstanbul(page);
    await scrollToPosition(page, at(0.7));
    const card = page.locator('[data-person-link="angler"]');
    await card.click();
    await expect(page).toHaveURL(/\/istanbul\/people\/angler$/);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/istanbul(#.*)?$/);
    await expect(card).toBeFocused();
  });

  test('"Skip to the people" lands on the first card', async ({ page }) => {
    await openIstanbul(page);
    await page.locator('[data-skip]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(`${scene} .stage`)).toHaveAttribute('data-visible', 'true');
    await expect(page.locator('[data-person-link]').first()).toBeFocused();
  });
});

test('a jump through the clock menu brings the right ink at once', async ({ page }) => {
  await openIstanbul(page);
  const ink = async (position: number) => {
    await scrollToPosition(page, position);
    return page.locator('[data-clock]').evaluate((element) => ['light', 'dark'].map((tone) => Number(getComputedStyle(element.querySelector(`[data-ink="${tone}"]`)!).opacity)));
  };
  expect(await ink(15)).toEqual([1, 0]);
  expect(await ink(27.6)).toEqual([0, 1]);
  expect(await ink(15)).toEqual([1, 0]);
  expect(await ink(0)).toEqual([0, 1]);
});

test('the same street stands exactly where it stood in the evening', async ({ page }) => {
  await openIstanbul(page);
  const street = (id: string) => rects(page, `[data-chapter="${id}"] [data-street] .plate`);
  await scrollToPosition(page, 0);
  const evening = await street('1750');
  await scrollToPosition(page, 28.5);
  const morning = await street('0740');
  expect(morning).toHaveLength(4);
  morning.forEach((layer, i) => {
    for (const side of ['left', 'right', 'top', 'bottom'] as const) expect(Math.abs(layer[side] - evening[i]![side])).toBeLessThan(1);
  });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator('footer')).toBeInViewport();
});
