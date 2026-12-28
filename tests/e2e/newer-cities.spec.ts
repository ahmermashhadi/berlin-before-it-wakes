import { expect, test, type Page } from '@playwright/test';
import { paris } from '../../src/content/paris/index.ts';
import { prague } from '../../src/content/prague/index.ts';
import { tokyo } from '../../src/content/tokyo/index.ts';
import { contrastOf, inkOf, openStory, scrollToPosition } from './helpers.ts';

/** What every city must do, whatever its scenes are. `times` are positions and what the clock shows there. */
const cities = [
  { city: tokyo, starts: 'day', times: [[0, '15:20'], [6, '18:50'], [9.5, '20:10'], [16.5, '01:20'], [26.4, '04:25'], [28, '04:50'], [0, '15:20']] },
  { city: prague, starts: 'night', times: [[0, '06:40'], [7.25, '07:58'], [10.25, '09:00'], [16.25, '14:37'], [19.25, '16:02'], [27.5, '23:30'], [0, '06:40']] },
  { city: paris, starts: 'night', times: [[0, '05:10'], [1.8, '05:47'], [5.5, '10:00'], [11.5, '15:00'], [22, '21:58'], [24, '00:30'], [28, '01:30'], [0, '05:10']] },
] as const;
const sizes = [[1280, 800], [390, 844], [844, 390]] as const;
const opacityOf = (page: Page, selector: string) => page.locator(selector).evaluate((element) => Number(getComputedStyle(element).opacity));

for (const { city, starts, times } of cities) {
  test.describe(city.name, () => {
    const startOf = (id: string) => city.chapters.slice(0, city.chapters.findIndex((chapter) => chapter.id === id)).reduce((sum, chapter) => sum + chapter.screens, 0);
    const first = city.chapters[0]!;
    const last = city.chapters.at(-1)!;

    for (const path of [city.path, ...city.people.map((person) => `${city.path}/people/${person.slug}`)]) {
      test(`${path} loads with one main heading`, async ({ page }) => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        await expect(page.locator('h1')).toHaveCount(1);
      });
    }

    test('the clock runs through the whole story', async ({ page }) => {
      await openStory(page, city.path);
      for (const [at, time] of times) {
        await scrollToPosition(page, at + 0.001);
        await expect(await inkOf(page)).toHaveText(time);
      }
    });

    test('the first paint already has the right ink, before any script has run', async ({ page }) => {
      await page.route('**/*.js', () => {});
      await page.goto(city.path, { waitUntil: 'commit' });
      await expect(page.locator('[data-clock] [data-ink="dark"]')).toHaveCSS('opacity', starts === 'day' ? '1' : '0');
      await expect(page.locator('[data-clock] [data-ink="light"]')).toHaveCSS('opacity', starts === 'day' ? '0' : '1');
    });

    test('a reload keeps the place', async ({ page }) => {
      await openStory(page, city.path);
      await scrollToPosition(page, 16.5);
      await page.waitForTimeout(500);
      const before = await (await inkOf(page)).textContent();
      await page.reload({ waitUntil: 'load' });
      await expect(await inkOf(page)).toHaveText(before!);
    });

    for (const [width, height] of sizes) {
      test(`the title and the clock are readable at ${width}x${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openStory(page, city.path);
        await page.waitForLoadState('networkidle');
        for (const text of ['h1', '[data-opening] p']) expect(await contrastOf(page, page.locator(text).first())).toBeGreaterThan(4.5);
        expect(await contrastOf(page, await inkOf(page))).toBeGreaterThan(4.5);
      });

      for (const chapter of city.chapters) {
        test(`every word of "${chapter.title}" is readable at ${width}x${height}`, async ({ page }) => {
          test.setTimeout(60_000); // Two photographs for each text.
          await page.setViewportSize({ width, height });
          await openStory(page, city.path);
          const turn = chapter.tone === 'turning' ? chapter.pace![1]![0] : 0.5;
          for (const progress of [...(chapter === first ? [] : [0.1]), 0.36, turn - 0.02, turn + 0.03, 0.75, ...(chapter === last ? [] : [0.9])]) {
            await scrollToPosition(page, startOf(chapter.id) + chapter.screens * progress);
            await page.waitForTimeout(chapter.id === city.peopleChapter ? 700 : 300); // The ground has changed, and the cards have arrived.
            expect(await contrastOf(page, await inkOf(page)), `clock at ${progress}`).toBeGreaterThan(4.5);
            if (chapter.level) expect(await contrastOf(page, page.locator(`[data-level="${await (await inkOf(page)).getAttribute('data-ink')}"]`)), `level at ${progress}`).toBeGreaterThan(4.5);
            for (const text of await page.locator(`[data-chapter="${chapter.id}"] :is(.words h2, [data-line], .card-name, .card-role)`).all()) {
              const shown = await text.evaluate((element) => Number(getComputedStyle(element).opacity));
              if (shown > 0.95 && (await text.isVisible())) expect(await contrastOf(page, text), `${await text.textContent()} at ${progress}`).toBeGreaterThan(4.5);
            }
          }
        });
      }

      test(`the people stand clear of the clock and the words at ${width}x${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openStory(page, city.path);
        await scrollToPosition(page, startOf(city.peopleChapter) + 2);
        await page.waitForTimeout(700);
        const words = await page.locator(`[data-chapter="${city.peopleChapter}"] .words h2`).evaluate((title) => {
          const range = document.createRange();
          range.selectNodeContents(title);
          return range.getBoundingClientRect().top;
        });
        const time = (await (await inkOf(page)).boundingBox())!;
        const cards = await page.locator('.card').evaluateAll((all) => all.map((card) => card.getBoundingClientRect()).map(({ right, top, bottom }) => ({ right, top, bottom })));
        expect(cards).toHaveLength(4);
        for (const card of cards) {
          expect(card.bottom).toBeLessThanOrEqual(words);
          expect(card.right <= time.x || card.top >= time.y + time.height).toBe(true);
        }
      });
    }

    test('a person opens over the story, and Escape leads back to their card', async ({ page }) => {
      await openStory(page, `${city.path}#${city.peopleChapter}`);
      const { slug } = city.people[1]!;
      const card = page.locator(`[data-person-link="${slug}"]`);
      await card.click();
      await expect(page).toHaveURL(new RegExp(`${city.path}/people/${slug}$`));
      await page.keyboard.press('Escape');
      await expect(page).toHaveURL(new RegExp(`${city.path}(#.*)?$`));
      await expect(card).toBeFocused();
    });

    test('the street returns exactly where it stood', async ({ page }) => {
      await openStory(page, city.path);
      const street = (id: string) => page.locator(`[data-chapter="${id}"] [data-street] .plate`).evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, top, width }) => [left, top, width].map(Math.round)));
      await scrollToPosition(page, 0);
      const before = await street(first.id);
      expect(before).toHaveLength(4);
      await scrollToPosition(page, 29);
      expect(await street(last.id)).toEqual(before);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator('footer')).toBeInViewport();
    });

    test('with reduced motion nothing is left out', async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));
      await openStory(page, city.path);
      for (const chapter of city.chapters) {
        await scrollToPosition(page, startOf(chapter.id) + chapter.screens * 0.8);
        await page.waitForTimeout(300);
        expect(await opacityOf(page, `[data-chapter="${chapter.id}"] [data-line]:last-child`)).toBe(1);
      }
      expect(errors).toEqual([]);
      await context.close();
    });

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test('every text and person is there', async ({ page }) => {
        await page.goto(city.path);
        await expect(page.locator('.words h2')).toHaveCount(10);
        for (const words of await page.locator('.words p').all()) await expect(words).toBeVisible();
        await expect(page.locator('[data-person-link]')).toHaveCount(4);
      });
    });
  });
}
