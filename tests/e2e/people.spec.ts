import { expect, test, type Page } from '@playwright/test';
import { clock, openStory, scrollToPosition } from './helpers.ts';

const overlay = (page: Page) => page.locator('[data-overlay]');
const card = (page: Page, slug: string) => page.locator(`[data-person-link="${slug}"]`);

async function openEarly(page: Page) {
  await openStory(page);
  await scrollToPosition(page, 12.5);
}
async function openBaker(page: Page) {
  await openEarly(page);
  await card(page, 'baker').click();
  await expect(overlay(page)).toHaveAttribute('data-state', 'open');
}

test('a portrait opens the person and gets its own address', async ({ page }) => {
  await openBaker(page);
  await expect(page).toHaveURL(/\/berlin\/people\/baker$/);
  await expect(overlay(page).getByRole('heading', { name: 'The baker' })).toBeVisible();
  await expect(overlay(page).getByRole('heading', { name: 'The baker' })).toBeFocused();
  const box = (await overlay(page).locator('[data-portrait]').boundingBox())!;
  expect(box.width).toBeCloseTo(1280, 0);
});

test('Back returns to the same minute, Forward opens the person again', async ({ page }) => {
  await openEarly(page);
  const before = await clock(page).textContent();
  await card(page, 'baker').click();
  await expect(overlay(page)).toHaveAttribute('data-state', 'open');
  await page.goBack();
  await expect(overlay(page)).toBeHidden();
  await expect(clock(page)).toHaveText(before!);
  await expect(card(page, 'baker')).toBeFocused();
  await page.goForward();
  await expect(overlay(page)).toHaveAttribute('data-state', 'open');
  await expect(overlay(page).getByRole('heading', { name: 'The baker' })).toBeVisible();
});

test('Escape and the back link both close it', async ({ page }) => {
  await openBaker(page);
  await page.keyboard.press('Escape');
  await expect(overlay(page)).toBeHidden();
  await expect(page).toHaveURL(/\/berlin$/);
  await card(page, 'driver').click();
  await expect(overlay(page)).toHaveAttribute('data-state', 'open');
  await overlay(page).getByRole('link', { name: /Back to/ }).click();
  await expect(overlay(page)).toBeHidden();
  await expect(page).toHaveURL(/\/berlin$/);
});

test('can be turned around while it is still opening', async ({ page }) => {
  await openEarly(page);
  // Timed inside the page, because the whole opening lasts only 600 ms.
  const states = await page.evaluate(async () => {
    const root = document.querySelector<HTMLElement>('[data-overlay]')!;
    const seen: string[] = [];
    new MutationObserver(() => seen.push(root.dataset.state!)).observe(root, { attributeFilter: ['data-state'] });
    document.querySelector<HTMLElement>('[data-person-link="baker"]')!.click();
    const state = () => root.dataset.state;
    while (state() !== 'opening') await new Promise(requestAnimationFrame);
    await new Promise((done) => setTimeout(done, 100));
    dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    while (state() !== 'closed') await new Promise(requestAnimationFrame);
    return seen;
  });
  expect(states).toEqual(['opening', 'closing', 'closed']);
  await expect(overlay(page)).toBeHidden();
  await expect(page).toHaveURL(/\/berlin$/);
});

test('two quick clicks open one person once', async ({ page }) => {
  await openEarly(page);
  await card(page, 'baker').dblclick();
  await expect(overlay(page)).toHaveAttribute('data-state', 'open');
  await expect(page.locator('[data-overlay] .person')).toHaveCount(1);
  await page.goBack();
  await expect(overlay(page)).toBeHidden();
  await expect(page).toHaveURL(/\/berlin$/);
});

test('choosing another person while one is closing ends on the last choice', async ({ page }) => {
  await openBaker(page);
  await page.evaluate(() => {
    history.back();
    setTimeout(() => document.querySelector<HTMLElement>('[data-person-link="florist"]')!.click(), 150);
  });
  await expect(page).toHaveURL(/\/berlin\/people\/florist$/);
  await expect(overlay(page)).toHaveAttribute('data-state', 'open');
  await expect(overlay(page).getByRole('heading', { level: 1 })).toHaveText('The florist');
});

test('the next person replaces this one, and one Back leaves', async ({ page }) => {
  await openBaker(page);
  await overlay(page).locator('[data-next]').click();
  await expect(overlay(page).getByRole('heading', { level: 1 })).toHaveText('The street sweeper');
  await expect(page).toHaveURL(/\/berlin\/people\/sweeper$/);
  await page.goBack();
  await expect(overlay(page)).toBeHidden();
  await expect(page).toHaveURL(/\/berlin$/);
});

test('falls back to the normal page when the content cannot load', async ({ page }) => {
  await openEarly(page);
  await page.route('**/berlin/people/baker', (route) => (route.request().resourceType() === 'fetch' ? route.abort() : route.continue()));
  await card(page, 'baker').click();
  await expect(page.locator('main[data-person="baker"] h1')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#story')).toBeAttached();
});

test('Cmd-click keeps the browser behavior', async ({ page, context }) => {
  await openEarly(page);
  const [tab] = await Promise.all([context.waitForEvent('page'), card(page, 'baker').click({ modifiers: ['ControlOrMeta'] })]);
  await tab.waitForLoadState();
  expect(tab.url()).toMatch(/\/berlin\/people\/baker$/);
  await expect(overlay(page)).toBeHidden();
});

test('the story behind cannot be reached while a person is open', async ({ page }) => {
  await openBaker(page);
  await expect(page.locator('#story')).toHaveAttribute('inert', '');
  await page.goBack();
  await expect(page.locator('#story')).not.toHaveAttribute('inert', '');
});

test('after a reload on the person, Back still leads to the story', async ({ page }) => {
  await openBaker(page);
  await page.reload();
  await expect(page.locator('main[data-person="baker"]')).toBeVisible();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await expect(clock(page)).toBeVisible();
});

test('a person can be scrolled with the mouse wheel, and the story stays put', async ({ page }) => {
  await openBaker(page);
  const before = await page.evaluate(() => scrollY);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => overlay(page).evaluate((element) => element.scrollTop)).toBeGreaterThan(300);
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('people still open and close', async ({ page }) => {
    await openBaker(page);
    await page.keyboard.press('Escape');
    await expect(overlay(page)).toBeHidden();
  });
});

test('an opened person looks the same as their own page', async ({ page }) => {
  const layout = (root: string) =>
    page.locator(root).evaluate((element) =>
      ['h1', '.person-title p', '.person-text', '.person-media figure', '[data-next]'].map((selector) => {
        const found = element.querySelector(selector)!;
        const box = found.getBoundingClientRect();
        return [selector, Math.round(box.x), Math.round(box.y), Math.round(box.height), getComputedStyle(found).fontSize];
      }),
    );
  await openBaker(page);
  const opened = await layout('[data-overlay]');
  await page.goto('/berlin/people/baker');
  expect(opened).toEqual(await layout('main'));
});
