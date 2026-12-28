import { expect, test } from '@playwright/test';

const urls = ['/', '/berlin', '/karachi', '/berlin/people/driver', '/berlin/people/florist', '/berlin/people/baker', '/berlin/people/sweeper', '/about'];

for (const url of urls) {
  test(`${url} loads with one main heading`, async ({ page }) => {
    const response = await page.goto(url);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('all chapters and people are readable', async ({ page }) => {
    await page.goto('/berlin');
    const titles = page.locator('[data-chapter] h2');
    await expect(titles).toHaveCount(12);
    for (const title of await titles.all()) await expect(title).toBeVisible();
    const links = page.locator('[data-chapter="0615"] a[href^="/berlin/people/"]');
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) await expect(link).toBeVisible();
  });
});

test.describe('without JavaScript, the opening', () => {
  test.use({ javaScriptEnabled: false });

  test('does not print its lines over the title', async ({ page }) => {
    await page.goto('/berlin');
    const title = (await page.locator('h1').boundingBox())!;
    const words = (await page.locator('[data-chapter="0400"] [data-line]').first().boundingBox())!;
    expect(words.y).toBeGreaterThanOrEqual(title.y + title.height);
  });
});
