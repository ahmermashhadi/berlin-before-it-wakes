import { expect, test } from '@playwright/test';
import { contrastOf, inkOf, openIstanbul, scrollToPosition } from './helpers.ts';

const people = ['deckhand', 'angler', 'soup-cook', 'simit-seller'];

for (const path of ['/istanbul', ...people.map((slug) => `/istanbul/people/${slug}`)]) {
  test(`${path} loads with one main heading`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('the clock runs from the last light to the morning', async ({ page }) => {
  await openIstanbul(page);
  for (const [at, time] of [[0, '17:50'], [4.5, '18:25'], [10, '21:15'], [16.5, '02:50'], [25.9, '07:16'], [27.5, '07:40'], [0, '17:50']] as const) {
    await scrollToPosition(page, at);
    await expect(await inkOf(page)).toHaveText(time);
  }
});

test('the first paint already has dark ink, before any script has run', async ({ page }) => {
  await page.route('**/*.js', () => {});
  await page.goto('/istanbul', { waitUntil: 'commit' });
  await expect(page.locator('[data-clock] [data-ink="dark"]')).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-clock] [data-ink="light"]')).toHaveCSS('opacity', '0');
  await expect(page.locator('.shade-day')).toHaveCSS('opacity', '1');
});

test.describe('after midnight', () => {
  test('a reload keeps the minute', async ({ page }) => {
    await openIstanbul(page);
    await scrollToPosition(page, 16.5);
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: 'load' });
    await expect(await inkOf(page)).toHaveText('02:50');
  });

  test('Back from another page keeps the minute', async ({ page }) => {
    await openIstanbul(page);
    await scrollToPosition(page, 16.5);
    await page.waitForTimeout(500);
    await page.goto('/about');
    await page.goBack();
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await expect(await inkOf(page)).toHaveText('02:50');
  });

  test('turning the phone keeps the minute', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openIstanbul(page);
    await scrollToPosition(page, 16.5);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    expect(['02:49', '02:50', '02:51']).toContain(await (await inkOf(page)).textContent());
  });
});

for (const [width, height] of [[1280, 800], [390, 844], [844, 390]] as const) {
  test(`the title, the clock and the first words are readable at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openIstanbul(page);
    await page.waitForLoadState('networkidle');
    for (const text of ['h1', '[data-opening] p']) expect(await contrastOf(page, page.locator(text).first())).toBeGreaterThan(4.5);
    expect(await contrastOf(page, await inkOf(page))).toBeGreaterThan(4.5);
    await scrollToPosition(page, 1.8);
    for (const text of ['h2', 'p']) expect(await contrastOf(page, page.locator(`[data-chapter="1750"] .words ${text}`).first())).toBeGreaterThan(4.5);
  });
}

test('windows come on, at the cursor or by scrolling', async ({ page, browser, baseURL }) => {
  await openIstanbul(page);
  const lit = page.locator('[data-chapter="1750"] [data-lit="true"]');
  await page.mouse.move(700, 400);
  await page.mouse.move(705, 405);
  await expect.poll(() => lit.count()).toBeGreaterThan(0);
  const phone = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const touch = await phone.newPage();
  await openIstanbul(touch);
  await scrollToPosition(touch, 2.2);
  await expect.poll(() => touch.locator('[data-chapter="1750"] [data-lit="true"]').count()).toBeGreaterThan(8);
  await phone.close();
});

test('a person opens over the story and leads back to it', async ({ page }) => {
  await openIstanbul(page, '#0700');
  await page.locator('[data-person-link="angler"]').click();
  await expect(page).toHaveURL(/\/istanbul\/people\/angler$/);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/istanbul(#0700)?$/);
  await page.goto('/istanbul/people/angler');
  await expect(page.locator('a[href^="/istanbul"]').first()).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every text, picture and person is there', async ({ page }) => {
    await page.goto('/istanbul');
    await expect(page.locator('.words h2')).toHaveCount(10);
    for (const words of await page.locator('.words p').all()) await expect(words).toBeVisible();
    await expect(page.locator('[data-person-link]')).toHaveCount(4);
  });
});
