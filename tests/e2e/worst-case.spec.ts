import { expect, test } from '@playwright/test';
import { openStory, scrollToPosition } from './helpers.ts';

test.use({ viewport: { width: 320, height: 640 } });

test('long German words stay inside a person page on a small phone', async ({ page }) => {
  await page.goto('/berlin/people/florist');
  await page.evaluate(() => {
    document.querySelector('h1')!.textContent = 'Blumengroßmarktsverkäuferin';
    document.querySelector('.person-text')!.textContent = 'Donaudampfschifffahrtsgesellschaftskapitän';
    document.querySelector('.person-next')!.textContent = 'Aleksandra Wiśniewska-Kowalczyk';
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('long chapter lines stay on a small screen', async ({ page }) => {
  await openStory(page);
  await scrollToPosition(page, 9);
  const box = await page.evaluate(() => {
    const line = document.querySelectorAll('.stage-bread [data-line]')[1]!;
    line.textContent = 'Bäckereifachverkäuferinnen und ihre Schichtübergabeprotokolle';
    const range = document.createRange();
    range.selectNodeContents(line);
    return range.getBoundingClientRect().right;
  });
  expect(box).toBeLessThanOrEqual(320);
});

test('the chapter menu can be opened with text twice as large', async ({ page }) => {
  await openStory(page);
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  await page.getByRole('button', { name: 'Chapters' }).click({ timeout: 3000 });
  await expect(page.getByRole('dialog').getByRole('link').last()).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click({ timeout: 3000 });
  await expect(page.getByRole('dialog')).toBeHidden();
});

for (const { name, width, height } of [
  { name: 'a small phone', width: 320, height: 640 },
  { name: 'a phone held sideways', width: 844, height: 390 },
]) {
  test(`cards and words do not collide on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openStory(page);
    await page.evaluate(() => (document.querySelectorAll('.card-name')[2]!.textContent = 'Aleksandra Wiśniewska'));
    await scrollToPosition(page, 12.5);
    const { cards, words, right } = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.card')].map((card) => card.getBoundingClientRect());
      return {
        cards: Math.max(...boxes.map((box) => box.bottom)),
        right: Math.max(...boxes.map((box) => box.right)),
        words: document.querySelector('#title-0615')!.getBoundingClientRect().top,
      };
    });
    expect(right).toBeLessThanOrEqual(width);
    expect(cards).toBeLessThanOrEqual(words);
  });
}
