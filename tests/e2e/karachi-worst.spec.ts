import { expect, test, type Page } from '@playwright/test';
import { clock, openKarachi, scrollToPosition } from './helpers.ts';

/** A place in every chapter where its words stand still. */
const places = [2, 3.8, 6.5, 9.2, 11, 12.6, 13.9, 15.3, 17, 19, 20.6, 22, 24, 27, 29];

/** What sticks out of the screen, or lies under the clock, at each place. */
async function flaws(page: Page) {
  const found: string[] = [];
  for (const at of places) {
    await scrollToPosition(page, at);
    found.push(
      ...(await page.evaluate((at) => {
        const flaws: string[] = [];
        const height = document.querySelector('.stage-ruler')!.getBoundingClientRect().height;
        const clock = document.querySelector('[data-clock]')!.getBoundingClientRect();
        const sound = document.querySelector('.bar button')!.getBoundingClientRect();
        for (const element of document.querySelectorAll('.stage[data-visible="true"] .words :is(h2, [data-line]:not(:has([data-word])), [data-word], button, a)')) {
          if (Number(getComputedStyle(element).opacity) < 0.5 || getComputedStyle(element).visibility === 'hidden' || !element.checkVisibility()) continue;
          const range = document.createRange();
          range.selectNodeContents(element);
          const { left, right, top, bottom } = range.getBoundingClientRect();
          const name = `${at} ${element.textContent!.trim().slice(0, 14)}`;
          if (left < 0 || right > innerWidth + 0.5) flaws.push(`${name}: outside at the side`);
          if (top < 0 || bottom > height + 0.5) flaws.push(`${name}: outside above or below`);
          for (const [what, box] of Object.entries({ clock, sound }))
            if (top < box.bottom - 12 && bottom > box.top && left < box.right - 12 && right > box.left + 12) flaws.push(`${name}: under the ${what}`);
        }
        return flaws;
      }, at)),
    );
  }
  return found;
}

for (const [width, height] of [[320, 568], [844, 390], [768, 1024], [1920, 700]] as const) {
  test(`all words fit at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openKarachi(page);
    expect(await flaws(page)).toEqual([]);
  });
}

test('all words fit on a phone with text twice as large', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openKarachi(page);
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  await page.waitForTimeout(200);
  const sound = (await page.getByRole('button', { name: 'Sound' }).boundingBox())!;
  expect((await page.locator('h1').boundingBox())!.y).toBeGreaterThanOrEqual(sound.y + sound.height - 24);
  expect(await flaws(page)).toEqual([]);
  await page.getByRole('button', { name: 'Chapters' }).click({ timeout: 3000 });
  for (const link of await page.getByRole('dialog').getByRole('link').all()) {
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeInViewport({ ratio: 0.9 });
  }
  await page.getByRole('button', { name: 'Close' }).click({ timeout: 3000 });
});

test('long names of places and people fit on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route('**/karachi', async (route) => {
    const response = await route.fetch();
    let html = await response.text();
    for (const [from, to] of [
      ['Dinner is a street.', 'Muhammad Ali Jinnah Road'],
      ['>stadium.<', '>Gulistan-e-Jauhar.<'],
      ['Nothing moves that does not have to.', 'North Nazimabad Shahrah-e-Noor-Jahan'],
      ['Higher. It cools on the way down.', 'Khayaban-e-Ittehad, Khayaban-e-Shahbaz'],
      ['The chai maker<', 'Muhammad Abdur-Rahman Siddiqui<'],
    ] as const) {
      expect(html).toContain(from);
      html = html.replaceAll(from, to);
    }
    await route.fulfill({ response, body: html });
  });
  await openKarachi(page);
  expect(await flaws(page)).toEqual([]);
  await scrollToPosition(page, 27);
  const { cards, words, right } = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll('.card')].map((card) => card.getBoundingClientRect());
    return { cards: Math.max(...boxes.map((box) => box.bottom)), right: Math.max(...boxes.map((box) => box.right)), words: document.querySelector('#title-0100')!.getBoundingClientRect().top };
  });
  expect(right).toBeLessThanOrEqual(320);
  expect(cards).toBeLessThanOrEqual(words);
});

test('a chapter chosen with the keyboard receives the focus, also after midnight', async ({ page }) => {
  await openKarachi(page);
  for (const [name, id, time] of [[/Burns Road/, '2100', '21:00'], [/The four/, '0100', '01:00'], [/Again/, 'again', '04:45']] as const) {
    await page.getByRole('button', { name: 'Chapters' }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('dialog').getByRole('link', { name }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(`#title-${id}`)).toBeFocused();
    await expect(clock(page)).toHaveText(time);
  }
});

test('a script that arrives after the fallback leaves the plain page alone', async ({ page }) => {
  await page.route('**/*.js', async (route) => {
    await new Promise((done) => setTimeout(done, 6800));
    await route.continue();
  });
  await page.goto('/karachi', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await expect(page.locator('html')).not.toHaveClass(/story-on/);
  const faded = await page.locator('[data-line]').evaluateAll((all) => all.filter((line) => getComputedStyle(line).opacity !== '1').length);
  expect(faded).toBe(0);
});

test('the sunset keeps its colors on a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openKarachi(page);
  await scrollToPosition(page, 21);
  const washed = await page.locator('[data-chapter="1820"] [data-wash]').evaluateAll((all) => Math.min(...all.map((wash) => wash.getBoundingClientRect().top)));
  expect(washed).toBeGreaterThan(390 * 0.35);
});

test('the lines of the street are as large as those of other chapters on a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openKarachi(page);
  const size = (id: string) => page.locator(`[data-chapter="${id}"] [data-line]`).first().evaluate((line) => getComputedStyle(line).fontSize);
  expect(await size('0445')).toBe(await size('0525'));
});

test('a missing picture breaks no scene', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(/karachi\/(the-bride|burns-road|white-heat|tape-ball|chai)\//, (route) => route.abort());
  await openKarachi(page);
  expect(await flaws(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const [width, height] of [[1280, 800], [390, 844]] as const) {
    test(`every chapter is a plain picture with its words on top at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/karachi');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(page.locator('[data-line]').filter({ visible: true })).toHaveCount(15);
      await expect(page.getByRole('link', { name: 'Begin again' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Hold to pour' })).toHaveCount(0);
    });
  }
});
