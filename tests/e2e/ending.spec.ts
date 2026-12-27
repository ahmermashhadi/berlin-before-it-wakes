import { expect, test, type Page } from '@playwright/test';
import { openStory, scrollToPosition } from './helpers.ts';

const opacity = (page: Page, selector: string) => page.locator(selector).evaluate((element) => Number(getComputedStyle(element).opacity));

test('day arrives evenly over the night', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 14);
  expect(await opacity(page, '[data-day]')).toBeLessThan(0.02);
  await scrollToPosition(page, 15.25);
  expect(await opacity(page, '[data-day]')).toBeGreaterThan(0.4);
  expect(await opacity(page, '[data-day]')).toBeLessThan(0.6);
  await scrollToPosition(page, 16.48);
  expect(await opacity(page, '[data-day]')).toBeGreaterThan(0.98);
});

test('the clock is light at night and dark by day, also after a jump', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 12);
  expect(await opacity(page, '[data-clock] [data-ink="dark"]')).toBe(0);
  await scrollToPosition(page, 17);
  expect(await opacity(page, '[data-clock] [data-ink="dark"]')).toBe(1);
  expect(await opacity(page, '[data-clock] [data-ink="light"]')).toBe(0);
  await scrollToPosition(page, 1);
  expect(await opacity(page, '[data-clock] [data-ink="dark"]')).toBe(0);
});

test('the clock stays readable while night turns into day', async ({ page }) => {
  await openStory(page);
  let unclear = 0;
  for (let position = 14.8; position < 15.7; position += 0.05) {
    await scrollToPosition(page, position);
    const strongest = Math.max(await opacity(page, '[data-clock] [data-ink="light"]'), await opacity(page, '[data-clock] [data-ink="dark"]'));
    if (strongest < 0.9) unclear++;
  }
  expect(unclear).toBeLessThanOrEqual(2);
});

test('no night shade is left over the day', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 17);
  expect(await opacity(page, '[data-shade="night"]')).toBe(0);
});

test('the crowd changes in cuts, one picture at a time', async ({ page }) => {
  await openStory(page);
  const shown = new Set<number>();
  for (let position = 16.6; position < 18; position += 0.1) {
    await scrollToPosition(page, position);
    const visible = await page.locator('[data-cut]').evaluateAll((cuts) => cuts.flatMap((cut, i) => (getComputedStyle(cut).opacity === '1' ? [i] : [])));
    expect(visible).toHaveLength(1);
    shown.add(visible[0]!);
  }
  expect(shown.size).toBe(4);
});

test('the morning line and the credits can be reached', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 17.7);
  await expect(page.getByText('Good morning. You just missed them.')).toBeInViewport();
  await scrollToPosition(page, 99);
  await page.getByRole('link', { name: 'About this story' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About this story');
});

test('sound is off until asked for', async ({ page }) => {
  const sounds: string[] = [];
  page.on('request', (request) => request.url().includes('/sound/') && sounds.push(request.url()));
  await openStory(page);
  await page.waitForLoadState('networkidle');
  const button = page.getByRole('button', { name: 'Sound' });
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(sounds).toEqual([]);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => sounds.length).toBe(2);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});

test('a missing sound file does not break the page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/sound/**', (route) => route.abort());
  await openStory(page);
  await page.getByRole('button', { name: 'Sound' }).click();
  await scrollToPosition(page, 5);
  expect(errors).toEqual([]);
});
