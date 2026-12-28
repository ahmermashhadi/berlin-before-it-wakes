import { expect, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';

/** Opens the story and waits until the scroll runtime is running. */
export async function openStory(page: Page, url = '/berlin') {
  await page.goto(url);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
}

/** Jumps straight to a position, in screen heights, and waits for two drawn frames. */
export async function scrollToPosition(page: Page, position: number) {
  await page.evaluate(async (target) => {
    const screen = document.querySelector('.stage-ruler')!.getBoundingClientRect().height;
    window.scrollTo(0, target * screen);
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
  }, position);
}

export const clock = (page: Page) => page.locator('[data-clock] [data-ink="light"]');

export const openKarachi = (page: Page, hash = '') => openStory(page, `/karachi${hash}`);

export const openIstanbul = (page: Page, hash = '') => openStory(page, `/istanbul${hash}`);

const luminance = (color: number[]) => {
  const [r, g, b] = color.map((value) => (value / 255 <= 0.03928 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/**
 * How well a text stands out, from 1 to 21, measured on the drawn page: its color against the
 * least favorable tenth of the picture behind it. 0 when something covers the text.
 */
export async function contrastOf(page: Page, text: Locator): Promise<number> {
  // On a busy computer the pictures of a chapter may still be on their way. One beside or below the screen may never be asked for.
  await page.evaluate(() => Promise.all([...document.querySelectorAll<HTMLImageElement>('.stage[data-visible="true"] img')].filter((image) => image.getBoundingClientRect().left < innerWidth && image.getBoundingClientRect().top < innerHeight).map((image) => image.decode().catch(() => {}))));
  const color = await text.evaluate((element) => getComputedStyle(element).color.match(/[\d.]+/g)!.slice(0, 3).map(Number));
  // The letters themselves, not the box around them, which is often as wide as the page.
  const box = await text.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { x, y, width, height };
  });
  const view = page.viewportSize()!;
  const x = Math.max(0, box.x);
  const y = Math.max(0, box.y);
  const clip = { x, y, width: Math.min(view.width, box.x + box.width) - x, height: Math.min(view.height, box.y + box.height) - y };
  const withText = await sharp(await page.screenshot({ clip })).removeAlpha().raw().toBuffer();
  const cover = await page.addStyleTag({ content: '.words *, .card *, [data-opening] *, [data-ink], [data-level], [data-front] :is(h1, h2, a, time) { color: transparent !important; }' });
  const { data, info } = await sharp(await page.screenshot({ clip })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await cover.evaluate((element) => (element as HTMLElement).remove());
  let changed = 0;
  for (let i = 0; i < data.length; i++) if (Math.abs(data[i]! - withText[i]!) > 24) changed++;
  if (changed < data.length / 50) return 0;
  const own = luminance(color);
  const all: number[] = [];
  for (let i = 0; i < data.length; i += info.channels * 7) {
    const behind = luminance([data[i]!, data[i + 1]!, data[i + 2]!]);
    all.push((Math.max(own, behind) + 0.05) / (Math.min(own, behind) + 0.05));
  }
  return all.sort((a, b) => a - b)[Math.floor(all.length / 10)]!;
}

/** The clock's digits in the ink that shows now. */
export async function inkOf(page: Page): Promise<Locator> {
  const dark = page.locator('[data-clock] [data-ink="dark"]');
  return Number(await dark.evaluate((element) => getComputedStyle(element).opacity)) > 0.5 ? dark : clock(page);
}
