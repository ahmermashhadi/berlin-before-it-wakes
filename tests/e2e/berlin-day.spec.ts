import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { FLYERS } from '../../src/chapters/the-field/flyers.ts';
import { clock, contrastOf, inkOf, openStory, scrollToPosition } from './helpers.ts';

const opacity = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) => all.map((element) => Number(getComputedStyle(element).opacity)));
const sizes = [[1280, 800], [390, 844], [844, 390]] as const;

test.describe('courtyards', () => {
  for (const [width, height] of [...sizes, [2200, 700]] as const) {
    test(`no edge of a yard ever shows at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openStory(page);
      let passed = 0;
      for (let at = 18; at <= 20.5; at += 0.06) {
        await scrollToPosition(page, at);
        const { solid, outside } = await page.evaluate(() => {
          const yards = [...document.querySelectorAll<HTMLElement>('[data-yard]')].map((yard) => ({ box: yard.getBoundingClientRect(), opacity: Number(getComputedStyle(yard).opacity), shown: getComputedStyle(yard).visibility !== 'hidden' }));
          const solid = yards.findIndex((yard) => yard.shown && yard.opacity === 1);
          const { left, right, top, bottom } = yards[solid]!.box;
          return { solid, outside: left > 0 || top > 0 || right < innerWidth || bottom < innerHeight };
        });
        expect(outside, `at ${at}`).toBe(false);
        passed = Math.max(passed, solid);
      }
      expect(passed).toBe(3);
    });
  }

  test('the last yard can be seen through all three gates', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 18.05);
    expect(await page.locator('[data-yard]').evaluateAll((all) => all.map((yard) => getComputedStyle(yard).visibility))).toEqual(Array(4).fill('visible'));
  });

  test('the hole in each gate is open, and what lies behind fills it', async ({ page }) => {
    await openStory(page);
    for (const at of [18.4, 18.8, 19.3]) {
      await scrollToPosition(page, at);
      const widths = await page.locator('[data-yard]').evaluateAll((all) => all.filter((yard) => getComputedStyle(yard).visibility !== 'hidden').map((yard) => yard.getBoundingClientRect().width));
      expect(widths.length).toBeGreaterThan(1);
      for (let i = 1; i < widths.length; i++) expect(widths[i]! / widths[i - 1]!).toBeGreaterThan(0.36);
    }
    // The pictures themselves: open in the middle, closed outside 36 percent of either side.
    for (const gate of [1, 2, 3]) {
      const { data, info } = await sharp(`public/media/courtyards/gate-${gate}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const alpha = (x: number, y: number) => data[(Math.round(y * info.height) * info.width + Math.round(x * info.width)) * 4 + 3]!;
      expect(alpha(0.5, 0.5)).toBe(0);
      for (const [x, y] of [[0.31, 0.5], [0.69, 0.5], [0.5, 0.31], [0.5, 0.69]] as const) expect(alpha(x, y)).toBe(255);
    }
  });
});

test.describe('the field', () => {
  const kites = (page: Page) => page.locator('[data-kite]').evaluateAll((all) => all.map((kite) => { const box = kite.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; }));

  test('five kites rise while scrolling', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 20.75);
    const low = await kites(page);
    await scrollToPosition(page, 22.5);
    const high = await kites(page);
    expect(high).toHaveLength(5);
    high.forEach((kite, i) => expect(kite.y).toBeLessThan(low[i]!.y));
  });

  test('the kites lean toward the cursor, each at its own pace', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 22);
    await page.mouse.move(640, 300);
    await page.waitForTimeout(1500);
    const before = await kites(page);
    await page.mouse.move(1270, 300);
    await page.waitForTimeout(150);
    const early = (await kites(page)).map((kite, i) => kite.x - before[i]!.x);
    await expect.poll(async () => Math.min(...(await kites(page)).map((kite, i) => kite.x - before[i]!.x))).toBeGreaterThan(15);
    expect(new Set(early.map(Math.round)).size).toBeGreaterThan(2);
  });

  test('the strings begin at the people in the picture', async ({ page }) => {
    for (const [width, height] of [...sizes, [1920, 700]] as const) {
      await page.setViewportSize({ width, height });
      await openStory(page);
      await scrollToPosition(page, 22);
      const hands = await page.evaluate(() => {
        const field = document.querySelector('[data-ground]')!.getBoundingClientRect();
        return [...document.querySelectorAll('[data-string]')].map((string) => {
          const { e, f } = new DOMMatrix(getComputedStyle(string).transform);
          return { x: (e - field.x) / field.width, y: (f - field.y) / field.height, seen: e > 0 && e < innerWidth };
        });
      });
      hands.forEach((hand, i) => {
        expect(hand.x).toBeCloseTo(FLYERS[i]!, 2);
        expect(hand.y).toBeCloseTo(0.66, 2);
        expect(hand.seen).toBe(true);
      });
    }
  });

  test('the kites know where the cursor is on arrival, and rest when it leaves the window', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 22);
    const middle = await kites(page);
    await scrollToPosition(page, 10);
    await page.mouse.move(1270, 300);
    await scrollToPosition(page, 22);
    const arrived = await kites(page);
    arrived.forEach((kite, i) => expect(kite.x - middle[i]!.x).toBeGreaterThan(15));
    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave')));
    await expect.poll(async () => Math.max(...(await kites(page)).map((kite, i) => Math.abs(kite.x - middle[i]!.x))), { timeout: 8_000 }).toBeLessThan(3);
  });

  for (const [width, height] of sizes) {
    test(`strings end at their kites, and all kites are in view at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openStory(page);
      for (const at of [21, 22, 23.2]) {
        await scrollToPosition(page, at);
        const ends = await page.locator('[data-string]').evaluateAll((all) => (all as HTMLElement[]).map((string) => {
          const { a, b, e, f } = new DOMMatrix(getComputedStyle(string).transform);
          return { x: e + a * string.offsetWidth, y: f + b * string.offsetWidth };
        }));
        const now = await kites(page);
        now.forEach((kite, i) => {
          expect(Math.hypot(kite.x - ends[i]!.x, kite.y - ends[i]!.y)).toBeLessThan(3);
          expect(kite.x).toBeGreaterThan(0);
          expect(kite.x).toBeLessThan(width);
          expect(kite.y).toBeGreaterThan(0);
        });
      }
    });
  }
});

test.describe('späti', () => {
  test('three doors open one after another, and their light comes on', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 23.55);
    expect((await opacity(page, '[data-shelf]')).every((light) => light < 0.3)).toBe(true);
    const order: string[] = [];
    for (let at = 23.6; at < 25.2; at += 0.1) {
      await scrollToPosition(page, at);
      const lit = (await opacity(page, '[data-shelf]')).map((light) => Number(light > 0.9)).join('');
      if (lit !== order.at(-1)) order.push(lit);
    }
    expect(order).toEqual(['000', '010', '110', '111']);
    const turned = await page.locator('[data-door]').evaluateAll((all) => all.map((door) => new DOMMatrix(getComputedStyle(door).transform).m11));
    turned.forEach((width) => expect(width).toBeLessThan(0.3));
  });

  for (const [width, height] of [[1280, 800], [2560, 1440], [3440, 1440]] as const) {
    test(`an open door leaves the next shelf in view at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openStory(page);
      await scrollToPosition(page, 25.2);
      const box = (selector: string) => page.locator(selector).evaluateAll((all) => all.map((element) => element.getBoundingClientRect()).map(({ left, right, width }) => ({ left, right, width })));
      const [doors, shelves] = [await box('[data-door]'), await box('[data-shelf]')];
      for (const i of [0, 1]) expect((shelves[i]!.right - doors[i + 1]!.left) / shelves[i]!.width).toBeLessThan(0.15);
    });
  }
});

test('the street stands still between Lamps on and Lights out', async ({ page }) => {
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await openStory(page);
    await scrollToPosition(page, 27.9);
    const boxes = await page.locator('[data-chapter="1920"] .plate, [data-chapter="2130"] .plate').evaluateAll((all) => all.map((plate) => { const { x, y, width } = plate.getBoundingClientRect(); return [x, y, width].map(Math.round).join(); }));
    expect(new Set(boxes).size).toBe(1);
  }
});

test('every picture of the day arrives', async ({ page }) => {
  await openStory(page);
  for (const at of [19, 22, 24.5, 26, 28.5]) {
    await scrollToPosition(page, at);
    await expect.poll(() => page.locator('.stage[data-visible="true"] img').evaluateAll((all) => all.length > 0 && all.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  }
});

test.describe('lights out', () => {
  for (const [width, height] of [[320, 568], [390, 664], [390, 844], [430, 932], [768, 1024], [844, 390], [1280, 800], [1920, 1080]] as const) {
    test(`four windows can be seen, and go dark one by one at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openStory(page);
      await scrollToPosition(page, 28.02);
      const lit = page.locator('[data-chapter="2130"] [data-window][data-lit="true"]');
      await expect(lit).toHaveCount(4);
      const words = (await page.locator('#title-2130').boundingBox())!;
      const beside = await page.locator('[data-chapter="2130"] [data-line]').evaluateAll((lines) => Math.max(...lines.map((line) => {
        const range = document.createRange();
        range.selectNodeContents(line);
        return range.getBoundingClientRect().right;
      })));
      for (const pane of await lit.evaluateAll((all) => all.map((one) => { const { left, right, top, bottom } = one.getBoundingClientRect(); return { left, right, top, bottom }; }))) {
        expect(pane.left).toBeGreaterThanOrEqual(0);
        expect(pane.right).toBeLessThanOrEqual(width);
        expect(pane.top).toBeGreaterThanOrEqual(0);
        expect(pane.bottom <= words.y || pane.left >= beside).toBe(true);
      }
      const counts: number[] = [];
      for (let at = 28.1; at <= 29.5; at += 0.1) {
        await scrollToPosition(page, at);
        counts.push(await lit.count());
      }
      expect([...new Set(counts)]).toEqual([4, 3, 2, 1, 0]);
    });
  }

  test('scrolling back turns the windows on again, and the clock back', async ({ page }) => {
    await openStory(page);
    await scrollToPosition(page, 29.5);
    await expect(clock(page)).toHaveText('22:00');
    await scrollToPosition(page, 28);
    await expect(clock(page)).toHaveText('21:30');
    await expect(page.locator('[data-chapter="2130"] [data-window][data-lit="true"]')).toHaveCount(4);
  });
});

for (const [width, height] of sizes) {
  test(`the clock and the words of the day are readable at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openStory(page);
    const weak: string[] = [];
    for (const at of [17.2, 18.6, 19.4, 20, 20.9, 21.6, 22.9, 23.8, 24.2, 25, 25.8, 26.4, 27.1, 27.6, 28.3, 29.3]) {
      await scrollToPosition(page, at);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(100);
      const ink = await contrastOf(page, await inkOf(page));
      if (ink < 4.5) weak.push(`clock at ${at}: ${ink.toFixed(1)}`);
      for (const line of await page.locator('.stage[data-visible="true"] [data-line], .stage[data-visible="true"] h2').all()) {
        if (Number(await line.evaluate((element) => getComputedStyle(element).opacity)) < 0.95) continue;
        const words = await contrastOf(page, line);
        if (words < 4.5) weak.push(`"${await line.textContent()}" at ${at}: ${words.toFixed(1)}`);
      }
    }
    expect(weak).toEqual([]);
  });
}

for (const [width, height] of [[1280, 800], [390, 844]] as const) {
  test(`the clock stays readable on the way into the Späti and out at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openStory(page);
    const weak: string[] = [];
    for (const middle of [23.4, 25.4])
      for (const step of [-0.05, -0.03, -0.01, 0.01, 0.03, 0.05]) {
        await scrollToPosition(page, middle + step);
        const ink = await contrastOf(page, await inkOf(page));
        if (ink < 4.5) weak.push(`${(middle + step).toFixed(3)}: ${ink.toFixed(1)}`);
      }
    expect(weak).toEqual([]);
  });
}

test('every word of the day fits at 320 pixels, and with doubled text', async ({ page }) => {
  for (const [width, height, text] of [[320, 568, 100], [390, 844, 200]] as const) {
    await page.setViewportSize({ width, height });
    await openStory(page);
    await page.addStyleTag({ content: `html { font-size: ${text}% }` });
    for (const at of [18.6, 20, 21.6, 23.2, 23.8, 25, 26, 27.5, 28.3, 29.3]) {
      await scrollToPosition(page, at);
      const outside = await page.locator('.stage[data-visible="true"] .words :is(h2, [data-line])').evaluateAll((all) => all.filter((element) => {
        if (Number(getComputedStyle(element).opacity) < 0.5) return false;
        const range = document.createRange();
        range.selectNodeContents(element);
        const { left, right, top } = range.getBoundingClientRect();
        return left < 0 || right > innerWidth + 0.5 || top < document.querySelector('[data-clock]')!.getBoundingClientRect().bottom - 12;
      }).map((element) => element.textContent));
      expect(outside, `${width}, ${text}%, at ${at}`).toEqual([]);
    }
  }
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('yards, kites and doors do not move', async ({ page }) => {
    await openStory(page);
    const moves = async (selector: string, from: number, to: number) => {
      const seen = new Set<string>();
      for (let at = from; at < to; at += 0.1) {
        await scrollToPosition(page, at);
        seen.add(await page.locator(selector).evaluateAll((all) => all.map((element) => getComputedStyle(element).transform).join()));
      }
      return seen.size;
    };
    expect(await moves('[data-yard]', 18, 20.4)).toBe(4); // Four still views.
    await page.mouse.move(100, 100);
    expect(await moves('[data-kite]', 20.6, 23.4)).toBe(1);
    const flying = await page.locator('[data-kite]').evaluateAll((all) => all.map((kite) => kite.getBoundingClientRect()).map(({ x, y }) => ({ x, y })));
    flying.forEach(({ x, y }) => expect(x > 0 && x < 1280 && y > 0 && y < 400).toBe(true));
    expect(new Set(flying.map(({ x }) => Math.round(x))).size).toBe(5);
    expect(await moves('[data-door]', 23.6, 25.4)).toBe(1);
    expect(await opacity(page, '[data-door]')).toEqual([0, 0, 0]);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all twelve chapters are there to read', async ({ page }) => {
    await page.goto('/berlin');
    await expect(page.locator('[data-chapter]')).toHaveCount(12);
    for (const line of ['Behind the last one, the baker sleeps.', 'The sky stayed open.', 'Everyone else goes out.']) await expect(page.getByText(line)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
  });
});

test('the names of the new chapters are readable on the plain page', async ({ page }) => {
  // The site's own scripts never arrive, so the page falls back to its plain form.
  await page.route(/\.js(\?|$)/, (route) => route.abort());
  await page.goto('/berlin');
  await expect(page.locator('html')).not.toHaveClass(/story-on/, { timeout: 10_000 });
  const weak: string[] = [];
  for (const id of ['1000', '1500', '1730', '1920', '2130']) {
    const title = page.locator(`#title-${id}`);
    await title.evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await page.waitForLoadState('networkidle');
    const words = await contrastOf(page, title);
    if (words < 4.5) weak.push(`${id}: ${words.toFixed(1)}`);
  }
  expect(weak).toEqual([]);
});
