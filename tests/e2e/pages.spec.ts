import { expect, test } from '@playwright/test';
import { paris } from '../../src/content/paris/index.ts';
import { prague } from '../../src/content/prague/index.ts';
import { tokyo } from '../../src/content/tokyo/index.ts';

const urls = ['/', '/berlin', '/karachi', '/istanbul', '/tokyo', '/prague', '/paris', ...[...paris.people.map(({ slug }) => `/paris/people/${slug}`), ...tokyo.people.map(({ slug }) => `/tokyo/people/${slug}`), ...prague.people.map(({ slug }) => `/prague/people/${slug}`)], '/istanbul/people/deckhand', '/istanbul/people/angler', '/istanbul/people/soup-cook', '/istanbul/people/simit-seller', '/berlin/people/driver', '/berlin/people/florist', '/berlin/people/baker', '/berlin/people/sweeper', '/about'];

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

test('every city is found from the front page and from About, by people and search engines', async ({ page }) => {
  for (const from of ['/', '/about']) {
    await page.goto(from);
    for (const city of ['/berlin', '/prague', '/istanbul', '/karachi', '/tokyo', '/paris']) await expect(page.locator(`main a[href="${city}"]`)).toHaveCount(1);
  }
  await expect(page.locator('main')).toContainText('Istanbul, shore to shore follows one night');
  await expect(page.locator('main')).toContainText('Paris, top to bottom follows one house');
  for (const city of ['/istanbul', '/paris']) {
    await page.goto(city);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  }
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
