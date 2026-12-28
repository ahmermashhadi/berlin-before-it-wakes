import { expect, test } from '@playwright/test';
import { openStory, scrollToPosition } from '../e2e/helpers.ts';

// Positions where nothing moves by itself: rain, snow and carp are left out.
const cities = { tokyo: [7.5, 9.2, 10.5, 12, 14, 16.5, 17.8, 18.3, 21, 23, 25.9, 28.8], prague: [0, 1.5, 4, 5.5, 7.8, 9.3, 11, 14, 18, 20.7, 25.9, 28.8], paris: [0, 1.25, 3.5, 6.5, 9.5, 13, 15.6, 18.5, 21, 23.5, 25.5, 28.5] };

for (const { name, width, height } of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]) {
  test.describe(name, () => {
    test.use({ viewport: { width, height } });

    for (const [city, positions] of Object.entries(cities))
      for (const position of positions) {
        test(`${city}, position ${position}`, async ({ page }) => {
          await openStory(page, `/${city}`);
          await scrollToPosition(page, position);
          await page.waitForLoadState('networkidle');
          await page.waitForTimeout(1300);
          await expect(page).toHaveScreenshot(`${city}-${name}-${position}.png`, { maxDiffPixelRatio: 0.001 });
        });
      }
  });
}
