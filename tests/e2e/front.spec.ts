import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { clock, contrastOf, openStory } from './helpers.ts';

const bands = (page: Page) => page.locator('[data-band]');
const begins = (page: Page) => bands(page).evaluateAll((all) => all.map((band) => band.getBoundingClientRect()).map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) })));
const light = (page: Page) => page.locator('[data-day]').evaluateAll((all) => all.map((day) => Number(getComputedStyle(day).opacity)));

async function openFront(page: Page, moment = '2027-12-28T10:00:00Z') {
  await page.clock.install({ time: new Date(moment) });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.clock.runFor(1500);
}

test('every city shows its own time and light, and both go on', async ({ page }) => {
  await openFront(page, '2027-12-28T03:30:20Z');
  await expect(page.locator('[data-time]')).toHaveText(['04:30', '08:30']);
  await expect.poll(() => light(page)).toEqual([0, 1]);
  await page.clock.runFor(60_000);
  await expect(page.locator('[data-time]')).toHaveText(['04:31', '08:31']);
  await page.clock.fastForward('10:30:00');
  await expect(page.locator('[data-time]')).toHaveText(['15:01', '19:01']);
  await expect.poll(async () => (await light(page))[1]).toBe(0);
});

test('bands stand side by side on a wide screen and on top of each other on a phone', async ({ page }) => {
  await openFront(page);
  expect(await begins(page)).toEqual([{ x: 0, y: 0 }, { x: 640, y: 0 }]);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => begins(page)).toEqual([{ x: 0, y: 0 }, { x: 0, y: 422 }]);
});

test('a band widens under the cursor, and gives way again', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(200, 400);
  await expect.poll(async () => (await begins(page))[1]!.x).toBeGreaterThan(730);
  await page.mouse.move(1200, 400);
  await expect.poll(async () => (await begins(page))[1]!.x).toBeLessThan(550);
});

for (const [name, index, path, start] of [['Berlin', 0, '/berlin', '04:00'], ['Karachi', 1, '/karachi', '04:45']] as const) {
  test(`${name} opens to the whole screen, and its clock runs to the start of the story`, async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // What the front page looks like at its last moment.
    await page.evaluate((chosen) => {
      addEventListener('pagehide', () => {
        const box = (element: Element) => { const { x, y, width, height } = element.getBoundingClientRect(); return { x, y, width, height }; };
        const all = [...document.querySelectorAll('[data-band]')];
        const corner = document.querySelector('[data-corner]')!;
        const last = { band: box(all[chosen]!), next: all[chosen + 1] && box(all[chosen + 1]!).x, time: corner.textContent, digits: box(corner), plate: box(all[chosen]!.querySelector('.plate')!), day: getComputedStyle(all[chosen]!.querySelector('[data-day]')!).opacity };
        sessionStorage.setItem('last', JSON.stringify(last));
      });
    }, index);
    await page.locator('[data-band] h2').nth(index).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(clock(page)).toHaveText(start);
    const { band, next, time, digits, plate, day } = JSON.parse((await page.evaluate(() => sessionStorage.getItem('last')))!);
    expect(band).toEqual({ x: 0, y: 0, width: 1280, height: 800 });
    if (index === 0) expect(next).toBe(1280);
    expect(time).toBe(start);
    expect(day).toBe('0');
    // The story takes over in the same place. Its layers stand slightly lower, which the picture allows for.
    const same = (await clock(page).boundingBox())!;
    for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(same[side] - digits[side])).toBeLessThan(1.5);
    const street = (await page.locator('.stage-empty .plate').first().boundingBox())!;
    for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(street[side] - plate[side])).toBeLessThan(6);
  });

  test(`${name}'s street does not jump when the story takes over`, async ({ page }) => {
    for (const [width, height] of [[1280, 800], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      const picture = async () => sharp(await page.screenshot()).removeAlpha().raw().toBuffer();
      await openStory(page, path);
      await page.addStyleTag({ content: '[data-opening], .bar, .shade, .words { visibility: hidden !important; }' });
      await page.waitForLoadState('networkidle');
      const story = await picture();
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: `.label, header, [data-day] { visibility: hidden; } [data-band]:nth-of-type(${index + 1}) { --at: 0 !important; --size: 1 !important; z-index: 1; } * { transition: none !important; }` });
      const front = await picture();
      let changed = 0;
      for (let i = 0; i < story.length; i++) if (Math.abs(story[i]! - front[i]!) > 24) changed++;
      expect(changed / story.length).toBeLessThan(0.01);
    }
  });
}

test('Back shows all cities again, also when the browser kept the page', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-band="karachi"] h2').click();
  await expect(page).toHaveURL(/\/karachi$/);
  await expect(clock(page)).toHaveText('04:45');
  await page.goBack();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect.poll(() => begins(page)).toEqual([{ x: 0, y: 0 }, { x: 640, y: 0 }]);
  // What a kept page goes through.
  await page.evaluate(() => {
    addEventListener('click', (event) => event.isTrusted || event.preventDefault());
    document.querySelector('[data-band]')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    setTimeout(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })), 300);
  });
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/:\d+\/$/);
  expect(await begins(page)).toEqual([{ x: 0, y: 0 }, { x: 640, y: 0 }]);
  await expect(page.locator('[data-corner]')).toBeHidden();
  await expect(page.locator('.label').first()).toHaveCSS('opacity', '1');
});

test('the keyboard goes to a city at once', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Karachi/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/karachi$/);
});

test('a click with Command or Control leaves the page as it is', async ({ page, context }) => {
  await page.goto('/');
  const tab = context.waitForEvent('page');
  await page.locator('[data-band="karachi"] h2').click({ modifiers: ['ControlOrMeta'] });
  await (await tab).waitForURL(/\/karachi$/);
  await page.waitForTimeout(300);
  await expect(page.locator('[data-front]')).not.toHaveAttribute('data-opening');
});

for (const [width, height] of [[1280, 800], [390, 844], [844, 390], [320, 568], [2560, 1080]] as const) {
  for (const moment of ['2027-12-28T10:00:00Z', '2027-12-28T22:00:00Z']) {
    test(`all words are readable and fit at ${width}x${height}, ${moment.slice(11, 13)} hours`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openFront(page, moment);
      const words = await page.locator('h1, header a, h2, [data-time]').all();
      expect(words).toHaveLength(6);
      const boxes: { x: number; y: number; width: number; height: number }[] = [];
      for (const word of words) {
        expect(await contrastOf(page, word)).toBeGreaterThan(4.5);
        const box = (await word.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
        boxes.push(box);
      }
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1).toBe(false)));
    });
  }
}

test('nothing is cut off or overlaps with text twice as large', async ({ page }) => {
  for (const [width, height] of [[1280, 800], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.addStyleTag({ content: 'html { font-size: 200% }' });
    await page.waitForTimeout(700);
    const boxes = await page.locator('h1, header a, h2, [data-time]').evaluateAll((all) => all.map((word) => { const { x, y, right, bottom } = word.getBoundingClientRect(); return { x, y, right, bottom }; }));
    boxes.forEach((a, i) => {
      expect(a.x >= 0 && a.right <= width && a.bottom <= height).toBe(true);
      boxes.slice(i + 1).forEach((b) => expect(a.x < b.right && b.x < a.right && a.y < b.bottom - 1 && b.y < a.bottom - 1).toBe(false));
    });
  }
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('a city fades in without anything moving', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const seen = new Set<string>();
      (window as unknown as { seen: Set<string> }).seen = seen;
      const look = () => {
        document.querySelectorAll('[data-band]:not([data-copy])').forEach((band) => seen.add(getComputedStyle(band).transform));
        requestAnimationFrame(look);
      };
      look();
      addEventListener('pagehide', () => sessionStorage.setItem('seen', String(seen.size)));
    });
    await page.locator('[data-band="karachi"] h2').dispatchEvent('click', { detail: 1 });
    await expect(page).toHaveURL(/\/karachi$/);
    expect(await page.evaluate(() => sessionStorage.getItem('seen'))).toBe('2');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the cities are links without a time', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-time]').first()).toBeHidden();
    await page.getByRole('link', { name: 'Berlin' }).getByRole('heading').click();
    await expect(page).toHaveURL(/\/berlin$/);
  });
});
