import { expect, test } from '@playwright/test';
import { openIstanbul, scrollToPosition } from '../e2e/helpers.ts';

const positions = [0, 1.5, 3, 4.5, 6, 8.2, 12.5, 14.5, 16.5, 19.5, 25.9, 28.5];

for (const { name, width, height } of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]) {
  test.describe(name, () => {
    test.use({ viewport: { width, height } });

    for (const position of positions) {
      test(`Istanbul, position ${position}`, async ({ page }) => {
        await openIstanbul(page);
        // The gulls beat their wings without end.
        await page.addStyleTag({ content: '.wings { animation: none !important; }' });
        await scrollToPosition(page, position);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1300);
        await expect(page).toHaveScreenshot(`istanbul-${name}-${position}.png`, { maxDiffPixelRatio: 0.001 });
      });
    }
  });
}
