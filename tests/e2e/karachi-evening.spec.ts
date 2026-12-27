import { expect, test, type Page } from '@playwright/test';
import { contrastOf, openKarachi, scrollToPosition } from './helpers.ts';

const sizes = [[390, 844], [844, 390], [1280, 800]] as const;

test.describe('burns road', () => {
  const dishes = (page: Page) =>
    page.locator('[data-dish]').evaluateAll((all) =>
      all.map((dish) => dish.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })),
    );
  const middle = async (page: Page) => (await dishes(page))[4]!;

  for (const [width, height] of sizes) {
    test(`nine dishes stand in a grid, then the middle one opens at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openKarachi(page);
      await scrollToPosition(page, 23.6);
      const grid = await dishes(page);
      expect(grid).toHaveLength(9);
      grid.forEach((dish, i) => {
        expect(dish.left).toBeGreaterThanOrEqual(0);
        expect(dish.right).toBeLessThanOrEqual(width);
        expect(dish.top).toBeGreaterThanOrEqual(0);
        expect(dish.bottom).toBeLessThanOrEqual(height);
        for (const other of grid.slice(0, i))
          expect(dish.left >= other.right || dish.right <= other.left || dish.top >= other.bottom || dish.bottom <= other.top).toBe(true);
      });

      await scrollToPosition(page, 25.2);
      const open = await middle(page);
      expect(open.left).toBeLessThanOrEqual(0.5);
      expect(open.top).toBeLessThanOrEqual(0.5);
      expect(open.right).toBeGreaterThanOrEqual(width - 0.5);
      expect(open.bottom).toBeGreaterThanOrEqual(height - 0.5);

      await scrollToPosition(page, 23.6);
      expect(await dishes(page)).toEqual(grid);
    });
  }

  test('the open dish still fills the screen after the phone is turned', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openKarachi(page);
    await scrollToPosition(page, 25.2);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(async () => (await middle(page)).right).toBeGreaterThanOrEqual(843.5);
    const open = await middle(page);
    expect(open.left).toBeLessThanOrEqual(0.5);
    expect(open.bottom).toBeGreaterThanOrEqual(389.5);
  });

  test('the line is readable over the open dish', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 25.2);
    expect((await middle(page)).right).toBeGreaterThan(1279);
    expect(await contrastOf(page, page.locator('[data-chapter="2100"] [data-line]'))).toBeGreaterThan(4.5);
  });

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('the grid fades in, then the one dish, and nothing travels', async ({ page }) => {
      await openKarachi(page);
      const seen = new Map<string, number>();
      for (let at = 22.52; at < 25.2; at += 0.12) {
        await scrollToPosition(page, at);
        const shown = await page.locator('[data-dishes]').evaluate((element) => Number(getComputedStyle(element).opacity));
        const place = JSON.stringify(await middle(page));
        seen.set(place, Math.max(seen.get(place) ?? 0, shown));
      }
      expect([...seen.values()]).toEqual([1, 1]);
      expect((await middle(page)).right).toBeGreaterThan(1279);
    });
  });
});
