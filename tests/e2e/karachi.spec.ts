import { expect, test, type Page } from '@playwright/test';
import { clock, contrastOf, inkOf, openKarachi, scrollToPosition } from './helpers.ts';

const overlay = (page: Page) => page.locator('[data-overlay]');
const position = (page: Page) => page.evaluate(() => scrollY / document.querySelector('.stage-ruler')!.getBoundingClientRect().height);

for (const path of ['/karachi', ...['fisher', 'chai-maker', 'bus-driver', 'grill-cook'].map((slug) => `/karachi/people/${slug}`)]) {
  test(`${path} loads with one main heading`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('the clock runs from night to the next night', async ({ page }) => {
  await openKarachi(page);
  const times = [[0, '04:45'], [11.75, '06:25'], [14.5, '09:30'], [17, '13:45'], [21.25, '18:55'], [25, '00:20'], [99, '04:45'], [14.5, '09:30']] as const;
  for (const [at, time] of times) {
    await scrollToPosition(page, at);
    await expect(clock(page)).toHaveText(time);
  }
});

test.describe('after midnight', () => {
  test('a reload keeps the minute', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 25);
    await page.waitForTimeout(400);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(300);
    await expect(clock(page)).toHaveText('00:20');
  });

  test('turning the phone keeps the minute', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openKarachi(page);
    await scrollToPosition(page, 25);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    expect(['00:19', '00:20', '00:21']).toContain(await clock(page).textContent());
  });

  test('opening a person and going Back keeps the minute', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 27);
    const before = await clock(page).textContent();
    await page.locator('[data-person-link="fisher"]').click();
    await expect(overlay(page)).toHaveAttribute('data-state', 'open');
    await expect(page).toHaveURL(/\/karachi\/people\/fisher$/);
    await page.goBack();
    await expect(overlay(page)).toBeHidden();
    await expect(clock(page)).toHaveText(before!);
  });
});

test('the two 04:45 have links of their own', async ({ page }) => {
  await openKarachi(page, '#again');
  expect(await position(page)).toBeCloseTo(28.5, 1);
  await page.goto('/about');
  await openKarachi(page, '#0445');
  expect(await position(page)).toBeCloseTo(0, 1);
});

test('closing a person stays in the same city', async ({ page }) => {
  await page.goto('/karachi/people/chai-maker');
  await page.getByRole('link', { name: 'Back to 01:00' }).click();
  await expect(page).toHaveURL(/\/karachi#0100$/);
  await expect(clock(page)).toHaveText('01:00');
  await page.goto('/berlin/people/baker');
  await page.getByRole('link', { name: 'Back to 06:15' }).click();
  await expect(page).toHaveURL(/\/berlin#0615$/);
});

for (const { name, width, height } of [{ name: 'desktop', width: 1280, height: 800 }, { name: 'phone', width: 390, height: 844 }]) {
  test(`the clock and the words are readable in every chapter on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openKarachi(page);
    const weak: string[] = [];
    for (const at of [1.7, 4.6, 6.5, 9.25, 10, 10.2, 12, 13.1, 14.5, 15.7, 17, 19, 21.5, 24, 25.2, 27, 29]) {
      await scrollToPosition(page, at);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(100);
      const ink = await contrastOf(page, await inkOf(page));
      if (ink < 4.5) weak.push(`clock at ${at}: ${ink.toFixed(1)}`);
      for (const line of await page.locator('.stage[data-visible="true"] [data-line], .stage[data-visible="true"] h2').all()) {
        if (Number(await line.evaluate((element) => getComputedStyle(element).opacity)) < 0.5) continue;
        const words = await contrastOf(page, line);
        if (words < 4.5) weak.push(`words at ${at}: ${words.toFixed(1)}`);
      }
    }
    expect(weak).toEqual([]);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('all twelve chapters and four people are readable', async ({ page }) => {
    await page.goto('/karachi');
    const titles = page.locator('[data-chapter] h2');
    await expect(titles).toHaveCount(12);
    for (const title of await titles.all()) await expect(title).toBeVisible();
    const people = page.locator('[data-chapter="0100"] a[href^="/karachi/people/"]');
    await expect(people).toHaveCount(4);
    for (const person of await people.all()) await expect(person).toBeVisible();
  });
});
