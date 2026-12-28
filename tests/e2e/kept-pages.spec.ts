import { expect, test } from '@playwright/test';
import { clock } from './helpers.ts';

// Playwright turns off the browser's memory for left pages. Readers have it on.
test.use({ launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] } });

for (const [city, start] of [['karachi', '04:45'], ['istanbul', '17:50'], ['tokyo', '15:20'], ['prague', '06:40'], ['paris', '05:10']] as const) test(`a front page the browser has kept shows all cities again after ${city}`, async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => addEventListener('pageshow', (event) => (document.documentElement.dataset.kept = String(event.persisted))));
  await page.locator(`[data-band="${city}"] h2`).click();
  await expect(page).toHaveURL(new RegExp(`/${city}$`));
  await expect(clock(page)).toHaveText(start);
  await page.goBack();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-kept', 'true'); // Otherwise this proves nothing.
  await expect(page.locator('[data-front]')).not.toHaveAttribute('data-opening');
  await expect(page.locator('[data-corner]')).toBeHidden();
  await expect(page.locator('.label').first()).toHaveCSS('opacity', '1');
  await page.locator('[data-band="berlin"] h2').click();
  await expect(page).toHaveURL(/\/berlin$/);
});
