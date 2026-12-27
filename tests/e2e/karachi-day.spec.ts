import { expect, test, type Page } from '@playwright/test';
import { openKarachi, scrollToPosition } from './helpers.ts';

test.describe('the bride', () => {
  const box = async (page: Page, name: string) => (await page.locator(`[data-${name}]`).boundingBox())!;
  const streets = (page: Page) => page.locator('[data-pass]').evaluateAll((layers) => layers.map((layer) => layer.getBoundingClientRect().x));

  test('the bus covers the screen as it comes and as it goes', async ({ page }) => {
    await openKarachi(page);
    for (const at of [13.02, 15.95]) {
      await scrollToPosition(page, at);
      const bus = await box(page, 'bus');
      expect(bus.x).toBeLessThanOrEqual(0);
      expect(bus.x + bus.width).toBeGreaterThanOrEqual(1280);
    }
    await scrollToPosition(page, 14.5);
    const bus = await box(page, 'bus');
    expect(bus.x + bus.width <= 0 || bus.x >= 1280).toBe(true);
  });

  test('the street passes sideways, near things faster, and the window stands still', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 14);
    const [before, frame] = [await streets(page), await box(page, 'frame')];
    await scrollToPosition(page, 15);
    const moved = (await streets(page)).map((x, i) => before[i]! - x);
    expect(moved).toHaveLength(3);
    expect(moved[0]!).toBeGreaterThan(100);
    expect(moved[1]!).toBeGreaterThan(moved[0]!);
    expect(moved[2]!).toBeGreaterThan(moved[1]!);
    expect(await box(page, 'frame')).toEqual(frame);
    await scrollToPosition(page, 14);
    expect(await streets(page)).toEqual(before);
  });

  for (const [width, height] of [[390, 844], [844, 390], [1280, 800], [1920, 700]] as const) {
    test(`no street ends inside the window at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openKarachi(page);
      for (const at of [13.4, 14.5, 15.7]) {
        await scrollToPosition(page, at);
        const edges = await page.locator('[data-pass]').evaluateAll((layers) => layers.map((layer) => layer.getBoundingClientRect()).map(({ left, right }) => [left, right]));
        expect(edges).toHaveLength(3);
        for (const [left, right] of edges) {
          expect(left).toBeLessThanOrEqual(0);
          expect(right).toBeGreaterThanOrEqual(width);
        }
      }
    });
  }

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('shows three still views', async ({ page }) => {
      await openKarachi(page);
      const seen = new Set<string>();
      for (let at = 13.5; at < 15.6; at += 0.15) {
        await scrollToPosition(page, at);
        seen.add(JSON.stringify(await streets(page)));
        expect((await box(page, 'bus')).x).toBeLessThanOrEqual(0);
      }
      expect(seen.size).toBe(3);
    });
  });
});

test.describe('white heat', () => {
  const shadows = (page: Page) =>
    page.locator('[data-shadow]').evaluateAll((all) =>
      all.map((shadow) => new DOMMatrix(getComputedStyle(shadow).transform)).map(({ c, d }) => ({ length: d, lean: c })),
    );

  test('shadows are shortest at 12:36, then lean the other way', async ({ page }) => {
    await openKarachi(page);
    const seen = [];
    for (const at of [16.1, 16.58, 17.8]) {
      await scrollToPosition(page, at);
      seen.push(await shadows(page));
    }
    const [morning, noon, afternoon] = seen;
    expect(noon!.length).toBeGreaterThanOrEqual(3);
    noon!.forEach((shadow, i) => {
      expect(shadow.length).toBeLessThan(morning![i]!.length);
      expect(shadow.length).toBeLessThan(afternoon![i]!.length);
      expect(Math.sign(morning![i]!.lean)).toBe(-Math.sign(afternoon![i]!.lean));
      expect(Math.abs(shadow.lean)).toBeLessThan(0.02);
    });
  });

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('the shadows take three still positions', async ({ page }) => {
      await openKarachi(page);
      const seen = new Set<string>();
      for (let at = 16.05; at < 17.8; at += 0.1) {
        await scrollToPosition(page, at);
        seen.add(JSON.stringify(await shadows(page)));
      }
      expect(seen.size).toBe(3);
    });
  });
});

test.describe('tape ball', () => {
  type Box = { left: number; right: number; top: number; bottom: number };
  const words = (page: Page) =>
    page.locator('[data-word]').evaluateAll((all) =>
      all.map((word) => word.getBoundingClientRect()).map(({ left, right, top, bottom }): Box => ({ left, right, top, bottom })),
    );

  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1280, 800]] as const) {
    test(`the sentence stays readable while the ball passes at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openKarachi(page);
      await scrollToPosition(page, 18.02);
      const resting = await words(page);
      expect(resting).toHaveLength(9);
      let furthest = 0;
      for (let step = 0; step < 20; step++) {
        const at = 18.1 + step * 0.0947;
        await scrollToPosition(page, at);
        const now = await words(page);
        now.forEach((word, i) => {
          furthest = Math.max(furthest, resting[i]!.top - word.top);
          expect(word.left, `word ${i} at ${at}`).toBeGreaterThanOrEqual(0);
          expect(word.right, `word ${i} at ${at}`).toBeLessThanOrEqual(width);
          expect(word.top, `word ${i} at ${at}`).toBeGreaterThanOrEqual(0);
          expect(word.bottom, `word ${i} at ${at}`).toBeLessThanOrEqual(height);
          // Each word comes after all earlier ones, beside or below them, and touches none.
          for (const earlier of now.slice(0, i)) expect(word.left >= earlier.right || word.top >= earlier.bottom, `word ${i} at ${at}`).toBe(true);
        });
      }
      expect(furthest).toBeGreaterThan(5);
    });
  }

  test('the ball finds the words again after the window changes', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 19);
    const ball = async () => (await page.locator('[data-ball]').boundingBox())!;
    const before = await ball();
    await page.setViewportSize({ width: 390, height: 800 });
    await page.waitForTimeout(200);
    const after = await ball();
    await openKarachi(page, '#1630');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await scrollToPosition(page, 19);
    const fresh = await ball();
    expect(after.x).not.toBeCloseTo(before.x, 0);
    expect(after.x).toBeCloseTo(fresh.x, 0);
    expect(after.y).toBeCloseTo(fresh.y, 0);
  });

  test('a screen reader gets one sentence', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 19);
    await expect(page.locator('#title-1630 + .lines')).toMatchAriaSnapshot(`- paragraph: One roll of tape makes any street a stadium.`);
  });

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('the sentence fades in and stands still, without a ball', async ({ page }) => {
      await openKarachi(page);
      await scrollToPosition(page, 18.05);
      const sentence = page.locator('[data-sentence]');
      const opacity = () => sentence.evaluate((element) => Number(getComputedStyle(element).opacity));
      expect(await opacity()).toBeLessThan(0.5);
      await scrollToPosition(page, 18.5);
      expect(await opacity()).toBe(1);
      const still = await words(page);
      await scrollToPosition(page, 19.2);
      expect(await words(page)).toEqual(still);
      await expect(page.locator('[data-ball]')).toBeHidden();
    });
  });
});
