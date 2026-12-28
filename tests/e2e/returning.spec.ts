import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { clock, openStory, scrollToPosition } from './helpers.ts';

const overlay = (page: Page) => page.locator('[data-overlay]');

async function openBaker(page: Page) {
  await openStory(page);
  await scrollToPosition(page, 12.5);
  await expect(clock(page)).toHaveText('06:32');
  await page.locator('[data-person-link="baker"]').click();
  await expect(overlay(page)).toHaveAttribute('data-state', 'open');
}

test('turning the phone while a person is open keeps the minute', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openBaker(page);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goBack();
  await expect(overlay(page)).toBeHidden();
  await page.waitForTimeout(300);
  await expect(clock(page)).toHaveText('06:32');
});

test('reloading a person and going Back returns to the same minute', async ({ page }) => {
  await openBaker(page);
  await page.reload();
  await expect(page.locator('main[data-person="baker"]')).toBeVisible();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(300);
  await expect(clock(page)).toHaveText('06:32');
});

for (const url of ['/berlin', '/berlin#0615']) {
  test(`reloading the story at ${url} keeps the minute`, async ({ page }) => {
    await openStory(page, url);
    await scrollToPosition(page, 8.5);
    const before = await clock(page).textContent();
    await page.waitForTimeout(400);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(300);
    await expect(clock(page)).toHaveText(before!);
  });
}

test('a link to 06:15 shows all the people', async ({ page }) => {
  await openStory(page, '/berlin#0615');
  await expect(clock(page)).toHaveText('06:15');
  const faintest = () => page.locator('.cards li').evaluateAll((items) => Math.min(...items.map((item) => Number(getComputedStyle(item).opacity))));
  await expect.poll(faintest).toBeGreaterThan(0.95);
});

test('the first Tab offers a way to the people', async ({ page }) => {
  await openStory(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to the people' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(clock(page)).toHaveText('06:15');
  await expect(page.locator('[data-person-link]').first()).toBeFocused();
});

test('a chapter chosen with the keyboard receives the focus', async ({ page }) => {
  await openStory(page);
  await page.getByRole('button', { name: 'Chapters' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('dialog').getByRole('link', { name: /Market/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#title-0445')).toBeFocused();
  await expect(clock(page)).toHaveText('04:45');
});

test('a script that arrives after the fallback leaves the plain page alone', async ({ page }) => {
  await page.route('**/*.js', async (route) => {
    await new Promise((done) => setTimeout(done, 6800));
    await route.continue();
  });
  await page.goto('/berlin', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await expect(page.locator('html')).not.toHaveClass(/story-on/);
  const faded = await page.locator('[data-line]').evaluateAll((all) => all.filter((line) => getComputedStyle(line).opacity !== '1').length);
  expect(faded).toBe(0);
});

test('posters wait until their chapter is near', async ({ page }) => {
  await page.route('/berlin', async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<img src="(\/media\/awake\/01\.webp)"[^>]*>/, '<video data-poster="$1" muted></video>');
    expect(html).toContain('<video data-poster');
    await route.fulfill({ response, body: html });
  });
  await openStory(page);
  const video = page.locator('[data-chapter="0700"] video');
  expect(await video.getAttribute('poster')).toBeNull();
  await scrollToPosition(page, 15);
  await expect(video).toHaveAttribute('poster', '/media/awake/01.webp');
});

test('a person has a visible way to close', async ({ page }) => {
  await openBaker(page);
  const close = overlay(page).getByRole('link', { name: 'Close' });
  await expect(close).toBeInViewport({ ratio: 1 });
  await close.click();
  await expect(overlay(page)).toBeHidden();
  await expect(clock(page)).toHaveText('06:32');
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('clips do not start by themselves', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = async function () {
        document.documentElement.dataset.played = 'true';
      };
    });
    await page.route('/berlin/people/baker', async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(/<img src="(\/media\/people\/baker\.webp)"[^>]*>/, '<video poster="$1" muted></video>');
      expect(body).toContain('<video poster');
      await route.fulfill({ response, body });
    });
    await page.goto('/berlin/people/baker', { waitUntil: 'load' });
    await page.waitForTimeout(500);
    await expect(page.locator('html')).not.toHaveAttribute('data-played', 'true');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the train heading can be read on its picture', async ({ page }) => {
    await page.goto('/berlin');
    const title = page.locator('#title-0420');
    await title.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const color = await title.evaluate((element) => getComputedStyle(element).color);
    const box = (await title.boundingBox())!;
    const picture = await page.screenshot({ clip: { x: box.x - 8, y: box.y, width: 6, height: box.height } });
    const { channels } = await sharp(picture).stats();
    const light = (rgb: number[]) => {
      const [r, g, b] = rgb.map((value) => ((value / 255 + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05;
    };
    const text = light(color.match(/\d+/g)!.slice(0, 3).map(Number));
    const behind = light(channels.slice(0, 3).map((channel) => channel.mean));
    expect(Math.max(text, behind) / Math.min(text, behind)).toBeGreaterThan(4.5);
  });
});

test('a jump is remembered at once, not only when the page closes', async ({ page }) => {
  await openStory(page, '/karachi');
  await page.getByRole('button', { name: 'Chapters' }).click();
  await page.getByRole('dialog').getByRole('link', { name: /The four/ }).click();
  await expect.poll(() => page.evaluate(() => history.state?.position)).toBeCloseTo(25.5, 1);
});

test('the chapter menu is closed when the browser brings the page back', async ({ page }) => {
  await openStory(page, '/karachi');
  await page.getByRole('button', { name: 'Chapters' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  // What the browser does when it keeps a page for Back.
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  await expect(page.getByRole('dialog')).toBeHidden();
});
