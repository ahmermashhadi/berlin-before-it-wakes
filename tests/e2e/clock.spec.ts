import { expect, test } from '@playwright/test';
import { clock, openStory, scrollToPosition } from './helpers.ts';

test('starts at 04:00 and stops at 22:00', async ({ page }) => {
  await openStory(page);
  await expect(clock(page)).toHaveText('04:00');
  await scrollToPosition(page, 99);
  await expect(clock(page)).toHaveText('22:00');
});

test('runs backward when scrolling up', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 9);
  await expect(clock(page)).toHaveText('05:52');
  await scrollToPosition(page, 1.25);
  await expect(clock(page)).toHaveText('04:10');
});

test('a chapter link opens at its time', async ({ page }) => {
  await openStory(page, '/berlin#0530');
  await expect(clock(page)).toHaveText('05:30');
});

test('an unknown link opens at 04:00 without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await openStory(page, '/berlin#9999');
  await expect(clock(page)).toHaveText('04:00');
  expect(errors).toEqual([]);
});

test('keeps its time after a reload', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 9);
  await page.reload();
  await expect(clock(page)).toHaveText('05:52');
});

test('keeps its time when the window is resized or rotated', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 8.4);
  await expect(clock(page)).toHaveText('05:45');
  await page.setViewportSize({ width: 800, height: 1100 });
  await page.waitForTimeout(200);
  expect(['05:44', '05:45', '05:46']).toContain(await clock(page).textContent());
});

test('shows one chapter in the middle of each chapter', async ({ page }) => {
  await openStory(page);
  const middles = { '0400': 1.25, '0420': 3.25, '0445': 5.5, '0530': 9, '0615': 12.5, '0650': 15.25, '0700': 17.25 };
  for (const [id, position] of Object.entries(middles)) {
    await scrollToPosition(page, position);
    const top = await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('[data-chapter]')?.id);
    expect(top).toBe(id);
  }
});

test('the words of two chapters never overlap while one hands over to the next', async ({ page }) => {
  await openStory(page);
  for (const position of [10.82, 10.86, 10.9, 10.94, 10.98]) {
    await scrollToPosition(page, position);
    const visible = await page.locator('.stage[data-visible="true"]').evaluateAll(
      (stages) => stages.filter((stage) => Number(getComputedStyle(stage.querySelector('.words')!).opacity) * Number(getComputedStyle(stage).opacity) > 0.02).length,
    );
    expect(visible).toBeLessThanOrEqual(1);
  }
});

test('media two chapters away is not requested', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url()));
  await openStory(page);
  await page.waitForLoadState('networkidle');
  expect(requested.some((url) => url.includes('/first-train/'))).toBe(true);
  expect(requested.filter((url) => /\/(market|bread|people|sunrise|awake)\//.test(url))).toEqual([]);
});

test.describe('the chapter menu', () => {
  test('opens by click, lists every chapter and jumps', async ({ page }) => {
    await openStory(page);
    await page.getByRole('button', { name: 'Chapters' }).click();
    const links = page.getByRole('dialog').locator('ol').getByRole('link');
    await expect(links).toHaveCount(12);
    await links.filter({ hasText: 'Bread' }).click();
    await expect(clock(page)).toHaveText('05:30');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#0530$/);
  });

  test('works by keyboard, without a fade', async ({ page }) => {
    await openStory(page);
    const button = page.getByRole('button', { name: 'Chapters' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(button).toBeFocused();
    await page.keyboard.press('Enter');
    await page.getByRole('link', { name: /Market/ }).focus();
    await page.keyboard.press('Enter');
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await expect(page.locator('[data-cover]')).toHaveCSS('opacity', '0');
    await expect(clock(page)).toHaveText('04:45');
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('the clock steps by chapter', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 9);
    await expect(clock(page)).toHaveText('05:30');
  });
});
