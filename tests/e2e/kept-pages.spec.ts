import { expect, test } from '@playwright/test';
import { clock } from './helpers.ts';

// Playwright turns off the browser's memory for left pages. Readers have it on.
test.use({ launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] } });

test('a front page the browser has kept shows all cities again', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => addEventListener('pageshow', (event) => (document.documentElement.dataset.kept = String(event.persisted))));
  await page.locator('[data-band="karachi"] h2').click();
  await expect(page).toHaveURL(/\/karachi$/);
  await expect(clock(page)).toHaveText('04:45');
  await page.goBack();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-kept', 'true'); // Otherwise this proves nothing.
  await expect(page.locator('[data-front]')).not.toHaveAttribute('data-opening');
  await expect(page.locator('[data-corner]')).toBeHidden();
  await expect(page.locator('.label').first()).toHaveCSS('opacity', '1');
  await page.locator('[data-band="berlin"] h2').click();
  await expect(page).toHaveURL(/\/berlin$/);
});
