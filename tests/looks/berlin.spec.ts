import { expect, test } from '@playwright/test';
import { openStory, scrollToPosition } from '../e2e/helpers.ts';

const positions = [0, 1.25, 3.25, 5.5, 9, 12.5, 14.3, 15.9, 17.25, 18.9, 22, 24.8, 25.9, 27.6, 28.2, 30.5];

for (const { name, width, height } of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]) {
  test.describe(name, () => {
    test.use({ viewport: { width, height } });

    for (const position of positions) {
      test(`position ${position}`, async ({ page }) => {
        await openStory(page);
        await scrollToPosition(page, position);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1300);
        await expect(page).toHaveScreenshot(`${name}-${position}.png`, { maxDiffPixelRatio: 0.001 });
      });
    }

    for (const [light, moment] of [['day', '2027-12-28T09:00:00Z'], ['night', '2027-12-28T22:00:00Z']] as const) {
      test(`front page by ${light}`, async ({ page }) => {
        await page.clock.setFixedTime(new Date(moment));
        await page.goto('/', { waitUntil: 'networkidle' });
        await page.waitForTimeout(1200);
        await expect(page).toHaveScreenshot(`${name}-front-${light}.png`, { maxDiffPixelRatio: 0.001 });
      });
    }

    for (const path of ['/berlin/people/baker', '/about']) {
      test(path, async ({ page }) => {
        await page.goto(path, { waitUntil: 'networkidle' });
        await expect(page).toHaveScreenshot(`${name}${path.replace('/berlin', '').replaceAll('/', '-')}.png`, { maxDiffPixelRatio: 0.001 });
      });
    }
  });
}
