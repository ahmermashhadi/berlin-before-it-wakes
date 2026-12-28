import { expect, test, type Page } from '@playwright/test';
import { openStory, scrollToPosition } from './helpers.ts';

const layerOffsets = (page: Page) =>
  page.locator('[data-chapter="0400"] [data-depth]').evaluateAll((layers) => layers.map((layer) => new DOMMatrix(getComputedStyle(layer).transform).f));

test('nearer layers of the street move further', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 0);
  const before = await layerOffsets(page);
  await scrollToPosition(page, 1.25);
  const after = await layerOffsets(page);
  const moved = after.map((y, i) => Math.abs(y - before[i]!));
  expect(moved).toHaveLength(4);
  expect(moved[1]!).toBeGreaterThan(moved[0]!);
  expect(moved[2]!).toBeGreaterThan(moved[1]!);
  expect(moved[3]!).toBeGreaterThan(moved[2]!);
  expect(moved[3]!).toBeLessThanOrEqual(800 * 0.12);
});

test('the title stands on the street, and gives way to it', async ({ page }) => {
  await openStory(page);
  await expect(page.locator('[data-opening]')).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-chapter="0400"] [data-street]')).toHaveCSS('opacity', '1');
  await scrollToPosition(page, 1);
  await expect(page.locator('[data-opening]')).toHaveCSS('opacity', '0');
  await expect(page.locator('[data-chapter="0400"] [data-street]')).toHaveCSS('opacity', '1');
});

test('the cursor light follows the mouse and lights windows nearby', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 1);
  const target = page.locator('[data-chapter="0400"] [data-window]').nth(5);
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x - 20, box.y + 10);
  await expect(target).toHaveAttribute('data-lit', 'true');
  await expect(page.locator('[data-chapter="0400"] [data-glow]')).toHaveCSS('opacity', '1');
  const far = page.locator('[data-chapter="0400"] [data-window]').nth(11);
  await expect(far).not.toHaveAttribute('data-lit', 'true');
  await expect.poll(async () => {
    const glow = (await page.locator('[data-chapter="0400"] [data-glow]').boundingBox())!;
    return Math.abs(glow.x + glow.width / 2 - (box.x - 20));
  }).toBeLessThan(5);
});

test('the train covers the whole screen halfway, then uncovers the market', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 3.25);
  const train = (await page.locator('[data-train]').boundingBox())!;
  expect(train.x).toBeLessThanOrEqual(0);
  expect(train.x + train.width).toBeGreaterThanOrEqual(1280);
  await scrollToPosition(page, 3.85);
  const behind = await page.evaluate(() => document.elementFromPoint(innerWidth - 20, 300)?.closest('[data-chapter]')?.id);
  expect(behind).toBe('0445');
});

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('there is no cursor light and windows come on by themselves', async ({ page }) => {
    await openStory(page);
    await expect(page.locator('[data-chapter="0400"] [data-glow]')).toBeHidden();
    await expect(page.locator('[data-chapter="0400"] [data-window][data-lit="true"]')).toHaveCount(0);
    await scrollToPosition(page, 2);
    await expect.poll(() => page.locator('[data-chapter="0400"] [data-window][data-lit="true"]').count()).toBeGreaterThan(2);
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('nothing travels', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 1.25);
    expect((await layerOffsets(page)).every((y) => y === 0)).toBe(true);
    await expect(page.locator('[data-chapter="0400"] [data-glow]')).toBeHidden();
    await scrollToPosition(page, 3.25);
    const train = (await page.locator('[data-train]').boundingBox())!;
    expect(train.x).toBe(0);
    expect(train.width).toBe(1280);
  });
});
