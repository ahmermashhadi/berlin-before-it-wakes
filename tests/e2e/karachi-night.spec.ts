import { expect, test, type Page } from '@playwright/test';
import { clock, contrastOf, inkOf, openKarachi, scrollToPosition } from './helpers.ts';

const opacity = (page: Page, selector: string) => page.locator(selector).evaluate((element) => Number(getComputedStyle(element).opacity));

test.describe('before', () => {
  test('the street is visible behind the title from the start', async ({ page }) => {
    await openKarachi(page);
    expect(await opacity(page, '[data-chapter="0445"] [data-street]')).toBe(1);
    await expect(page.locator('[data-opening]')).toHaveCSS('opacity', '1');
    await page.waitForLoadState('networkidle');
    expect(await contrastOf(page, page.locator('h1'))).toBeGreaterThan(4.5);
    expect(await contrastOf(page, page.locator('[data-opening] p').first())).toBeGreaterThan(4.5);
  });

  test('nothing darkens the title', async ({ page }) => {
    await openKarachi(page);
    const top = await page.locator('h1').evaluate((title) => {
      const { left, bottom } = title.getBoundingClientRect();
      title.closest<HTMLElement>('.stage')!.querySelectorAll<HTMLElement>('*').forEach((element) => (element.style.pointerEvents = 'auto'));
      return document.elementFromPoint(left + 20, bottom - 20) === title;
    });
    expect(top).toBe(true);
  });

  test('the cursor lights the windows nearby', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 1);
    const target = page.locator('[data-chapter="0445"] [data-window]').nth(5);
    const box = (await target.boundingBox())!;
    await page.mouse.move(box.x - 10, box.y + 10);
    await expect(target).toHaveAttribute('data-lit', 'true');
  });
});

test.describe('the call', () => {
  const rings = (page: Page) => page.locator('[data-ring]').evaluateAll((all) => all.map((ring) => Number(getComputedStyle(ring).opacity)));

  test('lights the roofs from near to far, and back', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 2.5);
    expect(await rings(page)).toEqual([0, 0, 0, 0, 0, 0]);
    await scrollToPosition(page, 3.6);
    const midway = await rings(page);
    for (let i = 1; i < 6; i++) expect(midway[i - 1]).toBeGreaterThanOrEqual(midway[i]!);
    expect(midway[0]).toBe(1);
    expect(midway[5]).toBe(0);
    await scrollToPosition(page, 4.9);
    expect(await rings(page)).toEqual([1, 1, 1, 1, 1, 1]);
    await scrollToPosition(page, 2.5);
    expect(await rings(page)).toEqual([0, 0, 0, 0, 0, 0]);
  });

  test('sends a circle outward from the minaret', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 3);
    const early = (await page.locator('[data-wave]').boundingBox())!;
    await scrollToPosition(page, 4);
    const late = (await page.locator('[data-wave]').boundingBox())!;
    expect(late.width).toBeGreaterThan(early.width * 1.5);
    expect(late.x + late.width / 2).toBeCloseTo(early.x + early.width / 2, 0);
  });

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('lights the roofs in three calm steps', async ({ page }) => {
      await openKarachi(page);
      const seen = [];
      for (const at of [2.8, 3.2, 3.8, 4.5]) {
        await scrollToPosition(page, at);
        await page.waitForTimeout(700);
        seen.push(await rings(page));
      }
      expect(seen).toEqual([[0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0], [1, 1, 1, 1, 1, 1]]);
      await expect(page.locator('[data-wave]')).toBeHidden();
    });
  });
});

test('harbour pictures drift at different speeds', async ({ page }) => {
  await openKarachi(page);
  const offsets = () => page.locator('[data-chapter="0525"] [data-item]').evaluateAll((items) => items.map((item) => new DOMMatrix(getComputedStyle(item).transform).f));
  await scrollToPosition(page, 5.5);
  const before = await offsets();
  await scrollToPosition(page, 7.5);
  const moved = (await offsets()).map((y, i) => Math.round(before[i]! - y));
  expect(moved).toHaveLength(9);
  expect(new Set(moved).size).toBeGreaterThan(5);
  expect(Math.min(...moved)).toBeGreaterThan(200);
});

test.describe('chai', () => {
  const stream = (page: Page) => page.locator('[data-stream]').evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).d);

  test('scrolling pours, and scrolling back lifts the tea again', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 8);
    expect(await stream(page)).toBe(0);
    await scrollToPosition(page, 8.7);
    expect(await stream(page)).toBeGreaterThan(0.2);
    expect(await stream(page)).toBeLessThan(0.8);
    await scrollToPosition(page, 9.3);
    expect(await stream(page)).toBe(1);
    await scrollToPosition(page, 8);
    expect(await stream(page)).toBe(0);
  });

  for (const { width, height } of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 1920, height: 700 }]) {
    test(`at ${width}x${height} the cup fills the screen with gold before the sunrise`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openKarachi(page);
      await scrollToPosition(page, 10.25);
      const cup = (await page.locator('[data-tea]').boundingBox())!;
      expect(cup.x).toBeLessThan(0);
      expect(cup.x + cup.width).toBeGreaterThan(width);
      await scrollToPosition(page, 10.45);
      expect(await opacity(page, '[data-gold]')).toBe(1);
    });
  }

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('the finished pour fades in, without a button or a zoom', async ({ page }) => {
      await openKarachi(page);
      await scrollToPosition(page, 8.1);
      expect(await opacity(page, '[data-pour]')).toBe(0);
      await scrollToPosition(page, 10.3);
      expect(await opacity(page, '[data-pour]')).toBe(1);
      expect(await stream(page)).toBe(1);
      await expect(page.getByRole('button', { name: 'Hold to pour' })).toHaveCount(0);
      expect(await page.locator('[data-zoom]').evaluate((element) => getComputedStyle(element).transform)).toBe('none');
    });
  });
});

test.describe('again', () => {
  test('shows the first street with four windows lit', async ({ page }) => {
    await openKarachi(page, '#again');
    await expect(page.locator('[data-chapter="again"] [data-window][data-lit="true"]')).toHaveCount(4);
    await expect(page.locator('[data-opening]')).toHaveCount(1);
  });
});

for (const { name, start, over } of [
  { name: 'day arrives over the night', start: 10.5, over: '[data-day]' },
  { name: 'night arrives over the day', start: 20, over: '[data-night]' },
]) {
  test(name, async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, start + 0.02);
    expect(await opacity(page, over)).toBeLessThan(0.02);
    await scrollToPosition(page, start + 1.25);
    expect(await opacity(page, over)).toBeGreaterThan(0.4);
    expect(await opacity(page, over)).toBeLessThan(0.6);
    await scrollToPosition(page, start + 2.48);
    expect(await opacity(page, over)).toBeGreaterThan(0.98);
  });

  test(`the clock and the words stay readable while ${name}`, async ({ page }) => {
    await openKarachi(page);
    const weak: string[] = [];
    let turning = 0;
    for (let at = start + 0.3; at < start + 2.2; at += 0.1) {
      await scrollToPosition(page, at);
      const shown = [];
      for (const line of await page.locator('.stage[data-visible="true"] [data-line]').all()) {
        if (Number(await line.evaluate((element) => getComputedStyle(element).opacity)) > 0.95) shown.push(line);
      }
      const ink = await inkOf(page);
      if (Number(await ink.evaluate((element) => getComputedStyle(element).opacity)) < 0.95) turning++;
      else if ((await contrastOf(page, ink)) < 4.5) weak.push(`clock at ${at.toFixed(1)}: ${(await contrastOf(page, ink)).toFixed(2)}`);
      for (const line of shown) if ((await contrastOf(page, line)) < 4.5) weak.push(`words at ${at.toFixed(1)}`);
    }
    expect(weak).toEqual([]);
    expect(turning).toBeLessThanOrEqual(1);
  });
}

test('the light is right at once after a jump', async ({ page }) => {
  await openKarachi(page);
  const dark = [];
  for (const at of [1, 17, 24, 17, 1]) {
    await scrollToPosition(page, at);
    dark.push(await opacity(page, '[data-clock] [data-ink="dark"]'));
  }
  expect(dark).toEqual([0, 1, 0, 1, 0]);
});

test('Skip to the people leads to 01:00, where all four show', async ({ page }) => {
  await openKarachi(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(clock(page)).toHaveText('01:00');
  await expect(page.locator('[data-person-link]').first()).toBeFocused();
  const faintest = () => page.locator('.cards li').evaluateAll((items) => Math.min(...items.map((item) => Number(getComputedStyle(item).opacity))));
  await expect.poll(faintest).toBeGreaterThan(0.95);
});
