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
