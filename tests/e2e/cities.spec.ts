import { expect, test } from '@playwright/test';
import { clock, openStory, scrollToPosition } from './helpers.ts';

const cities = [
  { from: '/', chapters: 7, other: 'Karachi, night to night', to: /\/karachi$/, start: '04:45' },
  { from: '/karachi', chapters: 12, other: 'Berlin before it wakes', to: /:\d+\/$/, start: '04:00' },
];

for (const { from, chapters, other, to, start } of cities) {
  test(`the menu of ${from} leads to the other city`, async ({ page }) => {
    await openStory(page, from);
    await page.locator('[data-clock]').click();
    const menu = page.getByRole('dialog', { name: 'Chapters' });
    await expect(menu.locator('ol').first().getByRole('link')).toHaveCount(chapters);
    await expect(menu.getByRole('navigation', { name: 'Other cities' }).getByRole('link')).toHaveCount(1);
    await menu.getByRole('link', { name: other }).click();
    await expect(page).toHaveURL(to);
    await expect(clock(page)).toHaveText(start);
  });

  test(`the footer of ${from} leads to the other city`, async ({ page }) => {
    await openStory(page, from);
    await scrollToPosition(page, 99);
    await page.locator('footer').getByRole('link', { name: other }).click();
    await expect(page).toHaveURL(to);
    await expect(clock(page)).toHaveText(start);
  });

  for (const [width, height] of [[1280, 500], [320, 568], [844, 390]] as const) {
    test(`every entry in the menu of ${from} can be reached at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openStory(page, from);
      await page.locator('[data-clock]').click();
      for (const link of await page.locator('[data-menu] a').all()) {
        await link.scrollIntoViewIfNeeded();
        await expect(link).toBeInViewport({ ratio: 0.98 });
        // Nothing lies on top of it, such as the Close button.
        expect(await link.evaluate((element) => {
          const { left, top, height } = element.getBoundingClientRect();
          return element.contains(document.elementFromPoint(left + 4, top + height / 2));
        })).toBe(true);
      }
    });
  }
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the footers still link the cities', async ({ page }) => {
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: 'Karachi, night to night' }).click();
    await expect(page).toHaveURL(/\/karachi$/);
  });
});
