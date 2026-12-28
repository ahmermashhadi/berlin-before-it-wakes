import { expect, test } from '@playwright/test';
import { clock, openStory, scrollToPosition } from './helpers.ts';

for (const { from, start, chapters } of [{ from: '/berlin', start: '04:00', chapters: 12 }, { from: '/karachi', start: '04:45', chapters: 12 }, { from: '/istanbul', start: '17:50', chapters: 10 }, { from: '/tokyo', start: '15:20', chapters: 10 }, { from: '/prague', start: '06:40', chapters: 10 }, { from: '/paris', start: '05:10', chapters: 10 }]) {
  test(`the menu of ${from} leads to all cities`, async ({ page }) => {
    await openStory(page, from);
    await expect(clock(page)).toHaveText(start);
    await page.locator('[data-clock]').click();
    const menu = page.getByRole('dialog', { name: 'Chapters' });
    await expect(menu.locator('ol').first().getByRole('link')).toHaveCount(chapters);
    await menu.getByRole('link', { name: 'All cities' }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
  });

  test(`the end of ${from} leads to all cities`, async ({ page }) => {
    await openStory(page, from);
    await scrollToPosition(page, 99);
    await page.locator('footer').getByRole('link', { name: 'All cities' }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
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

test.describe("Berlin's old addresses", () => {
  test('a link to a chapter leads to that chapter', async ({ page }) => {
    await page.goto('/#0530');
    await expect(page).toHaveURL(/\/berlin#0530$/);
    await expect(clock(page)).toHaveText('05:30');
  });

  test('a chapter typed on the front page leads there too', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => (location.hash = '#1500'));
    await expect(page).toHaveURL(/\/berlin#1500$/);
  });

  test('an unknown chapter stays on the front page', async ({ page }) => {
    await page.goto('/#9999');
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/\/#9999$/);
  });

  test('Back does not get caught between the addresses', async ({ page }) => {
    await page.goto('/about');
    await page.goto('/people/baker');
    await expect(page).toHaveURL(/\/berlin\/people\/baker$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/about$/);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    for (const person of ['driver', 'florist', 'baker', 'sweeper']) {
      test(`${person} is still found`, async ({ page }) => {
        await page.goto(`/people/${person}`);
        await expect(page).toHaveURL(new RegExp(`/berlin/people/${person}$`));
        await expect(page.locator(`main[data-person="${person}"]`)).toBeVisible();
      });
    }

    test('the ends of the stories lead to all cities', async ({ page }) => {
      await page.goto('/berlin');
      await page.locator('footer').getByRole('link', { name: 'All cities' }).click();
      await expect(page).toHaveURL(/:\d+\/$/);
    });
  });
});
