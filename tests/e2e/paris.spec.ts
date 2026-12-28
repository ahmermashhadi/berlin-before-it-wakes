import { expect, test, type Page } from '@playwright/test';
import { contrastOf, inkOf, openStory, scrollToPosition } from './helpers.ts';

const level = async (page: Page) => {
  const dark = page.locator('[data-level="dark"]');
  return Number(await dark.evaluate((element) => getComputedStyle(element).opacity)) > 0.5 ? dark : page.locator('[data-level="light"]');
};

test('the clock says how far down the house the reader is', async ({ page }) => {
  await openStory(page, '/paris');
  for (const [at, name] of [[0.001, 'Roof'], [12, 'Second floor'], [25, 'Below']] as const) {
    await scrollToPosition(page, at);
    await expect(await level(page)).toHaveText(name);
    expect(await contrastOf(page, await level(page))).toBeGreaterThan(4.5);
  }
  await page.locator('[data-clock]').click();
  await page.locator('a[href="#1000"]').click();
  await expect(page.locator('[data-level="dark"]')).toHaveText('Sixth floor');
  await expect(page.locator('[data-level="dark"]')).toHaveCSS('opacity', '1');
});

test('the sun comes up over the roofs', async ({ page }) => {
  await openStory(page, '/paris');
  const morning = () => page.locator('[data-chapter="0510"] [data-after]').first().evaluate((picture) => Number(getComputedStyle(picture).opacity));
  await scrollToPosition(page, 0.5);
  expect(await morning()).toBe(0);
  await scrollToPosition(page, 1.75);
  await expect(page.locator('[data-clock] [data-ink="light"]')).toHaveCSS('opacity', '1');
  await scrollToPosition(page, 1.85);
  await expect(page.locator('[data-clock] [data-ink="dark"]')).toHaveCSS('opacity', '1');
  await expect(await inkOf(page)).toHaveText('05:54');
  await scrollToPosition(page, 2.45);
  expect(await morning()).toBe(1);
});
