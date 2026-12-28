import { expect, test, type Page } from '@playwright/test';
import { keyAt } from '../../src/chapters/second-floor/tune.ts';
import { contrastOf, inkOf, openStory, scrollToPosition } from './helpers.ts';

const level = async (page: Page) => {
  const dark = page.locator('[data-level="dark"]');
  return Number(await dark.evaluate((element) => getComputedStyle(element).opacity)) > 0.5 ? dark : page.locator('[data-level="light"]');
};

test('the clock says how far down the house the reader is', async ({ page }) => {
  await openStory(page, '/paris');
  for (const [at, name] of [[0.001, 'Roof'], [12, 'Second floor'], [25, 'Below']] as const) {
    await scrollToPosition(page, at);
    await expect(await level(page)).toHaveText(name);
    expect(await contrastOf(page, await level(page))).toBeGreaterThan(4.5);
  }
  await page.locator('[data-clock]').click();
  await page.locator('a[href="#1000"]').click();
  await expect(page.locator('[data-level="dark"]')).toHaveText('Sixth floor');
  await expect(page.locator('[data-level="dark"]')).toHaveCSS('opacity', '1');
});

test('the sun comes up over the roofs', async ({ page }) => {
  await openStory(page, '/paris');
  const morning = () => page.locator('[data-chapter="0510"] [data-after]').first().evaluate((picture) => Number(getComputedStyle(picture).opacity));
  await scrollToPosition(page, 0.5);
  expect(await morning()).toBe(0);
  await scrollToPosition(page, 1.75);
  await expect(page.locator('[data-clock] [data-ink="light"]')).toHaveCSS('opacity', '1');
  await scrollToPosition(page, 1.85);
  await expect(page.locator('[data-clock] [data-ink="dark"]')).toHaveCSS('opacity', '1');
  await expect(await inkOf(page)).toHaveText('05:54');
  await scrollToPosition(page, 2.45);
  expect(await morning()).toBe(1);
});

const sizes = [[1280, 800], [390, 844], [844, 390]] as const;
/** The box of every element, as it is drawn. */
const boxes = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) => all.map((one) => {
  const { left, top, right, bottom, width, height } = one.getBoundingClientRect();
  return { left, top, right, bottom, width, height, shown: Number(getComputedStyle(one).opacity) };
}));
const still = () => test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.describe('Zinc', () => {
  const laid = (page: Page) => page.locator('[data-sheet]').evaluateAll((all) => all.filter((sheet) => Number(getComputedStyle(sheet).opacity) === 1 && new DOMMatrix(getComputedStyle(sheet).transform).f === 0).length);

  test('every bit of scroll lays one more sheet, and takes it off again', async ({ page }) => {
    await openStory(page, '/paris');
    for (const [progress, count] of [[0.03, 0], [0.45, 9], [0.85, 18], [0.45, 9]] as const) {
      await scrollToPosition(page, 2.5 + 3 * progress);
      expect(await laid(page), `at ${progress}`).toBe(count);
    }
  });

  test('no board shows between the sheets', async ({ page }) => {
    for (const [width, height] of [...sizes, [3440, 1000], [320, 568]] as const) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      await scrollToPosition(page, 2.5 + 3 * 0.9);
      const all = await boxes(page, '[data-sheet]');
      expect(Math.min(...all.map(({ left }) => left))).toBeLessThanOrEqual(0);
      expect(Math.min(...all.map(({ top }) => top))).toBeLessThanOrEqual(0);
      expect(Math.max(...all.map(({ right }) => right))).toBeGreaterThanOrEqual(width);
      expect(Math.max(...all.map(({ bottom }) => bottom))).toBeGreaterThanOrEqual(height);
      for (const sheet of all) {
        if (sheet.right < width - 1) expect(all.some(({ left, top }) => Math.abs(left - sheet.right) <= 1 && Math.abs(top - sheet.top) <= 1)).toBe(true);
        if (sheet.bottom < height - 1) expect(all.some(({ left, top }) => Math.abs(top - sheet.bottom) <= 1 && Math.abs(left - sheet.left) <= 1)).toBe(true);
      }
    }
  });

  test('the sheets take the color of the sky', async ({ page }) => {
    await openStory(page, '/paris');
    const sky = async (progress: number) => {
      await scrollToPosition(page, 2.5 + 3 * progress);
      return (await boxes(page, '[data-reflection]'))[0]!.shown;
    };
    expect(Math.abs((await sky(0.2)) - (await sky(0.8)))).toBeGreaterThan(0.3);
  });

  test.describe('with reduced motion', () => {
    still();
    test('the roof is bare, half covered and finished', async ({ page }) => {
      await openStory(page, '/paris');
      for (const [progress, count] of [[0.1, 0], [0.5, 9], [0.9, 18]] as const) {
        await scrollToPosition(page, 2.5 + 3 * progress);
        expect(await laid(page)).toBe(count);
      }
      expect(await page.locator('[data-sheet]').evaluateAll((all) => new Set(all.map((sheet) => getComputedStyle(sheet).transform)).size)).toBe(1);
    });
  });
});

test.describe('Sixth floor', () => {
  const at = async (page: Page, progress: number) => {
    await scrollToPosition(page, 5.5 + 2.5 * progress);
    const [sun] = await boxes(page, '[data-sun]');
    return { x: (sun!.left + sun!.right) / 2, y: (sun!.top + sun!.bottom) / 2, shape: await page.locator('[data-sun]').evaluate((one) => getComputedStyle(one).transform) };
  };

  test('the square of sun walks across the room', async ({ page }) => {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      const walk: Awaited<ReturnType<typeof at>>[] = [];
      for (let progress = 0; progress <= 1; progress += 0.1) walk.push(await at(page, progress));
      walk.slice(1).forEach(({ x }, i) => expect(x).toBeGreaterThan(walk[i]!.x));
      expect(walk.at(-1)!.x - walk[0]!.x).toBeGreaterThan(width * 0.45);
      for (const { y } of walk) expect(y).toBeGreaterThan(height * 0.28);
      const slant = (matrix: string) => matrix.split(',').slice(0, 4).join();
      expect(slant(walk[1]!.shape)).not.toBe(slant(walk[9]!.shape));
    }
  });

  test.describe('with reduced motion', () => {
    still();
    test('the sun has a place in the morning and one at noon', async ({ page }) => {
      await openStory(page, '/paris');
      const places = new Set<number>();
      for (const progress of [0.05, 0.2, 0.35, 0.65, 0.8, 0.95]) places.add(Math.round((await at(page, progress)).x));
      expect(places.size).toBe(2);
    });
  });
});

const wide = [...sizes, [3440, 1000], [320, 568]] as const;

test.describe('Shutters', () => {
  const at = (page: Page, progress: number) => scrollToPosition(page, 8 + 3.5 * progress);
  const open = (page: Page) => page.locator('[data-shutters]').evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.open === 'true'));

  test('one floor after the other fills the screen', async ({ page }) => {
    for (const [width, height] of wide) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      for (const [floor, progress] of [0.1, 0.5, 0.9].entries()) {
        await at(page, progress);
        const box = (await boxes(page, '[data-floor]'))[floor]!;
        expect(box.left).toBeLessThanOrEqual(0.5);
        expect(box.top).toBeLessThanOrEqual(0.5);
        expect(box.right).toBeGreaterThanOrEqual(width - 0.5);
        expect(box.bottom).toBeGreaterThanOrEqual(height - 0.5);
      }
      for (const progress of [0, 0.31, 0.7, 1]) {
        await at(page, progress);
        const [house] = [await boxes(page, '[data-floor]')];
        expect(house[0]!.top).toBeLessThanOrEqual(0.5);
        expect(house[2]!.bottom).toBeGreaterThanOrEqual(height - 0.5);
      }
    }
  });

  test('they are closed when a floor arrives, and open before it leaves', async ({ page }) => {
    await openStory(page, '/paris');
    for (const [progress, count] of [[0, 0], [0.22, 3], [0.4, 3], [0.6, 6], [0.78, 6], [0.99, 9]] as const) {
      await at(page, progress);
      expect((await open(page)).filter(Boolean).length, `at ${progress}`).toBe(count);
    }
  });

  test('a press opens one early, and it stays open', async ({ page }) => {
    await openStory(page, '/paris');
    await at(page, 0.41);
    const box = (await boxes(page, '[data-shutters]'))[5]!;
    await page.mouse.click(box.left + box.width / 2, box.top + box.height / 2);
    expect((await open(page)).slice(3, 6)).toEqual([false, false, true]);
    await at(page, 0.4);
    expect((await open(page))[5]).toBe(true);
    // The leaves no longer cover the middle of the window.
    await expect.poll(() => page.locator('[data-shutters]').nth(5).locator('[data-leaf]').first().evaluate((leaf, middle) => leaf.getBoundingClientRect().right < middle, box.left + 5)).toBe(true);
  });

  test('a finger on a window still scrolls the page', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await openStory(page, '/paris');
    await at(page, 0.41);
    const before = await page.evaluate(() => scrollY);
    const session = await context.newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y: number) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }] });
    await touch('touchStart', 480);
    for (let y = 460; y >= 250; y -= 23) await touch('touchMove', y);
    await touch('touchEnd', 250);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 100);
    await context.close();
  });

  test.describe('with reduced motion', () => {
    still();
    test('they open without swinging', async ({ page }) => {
      await openStory(page, '/paris');
      await at(page, 0.2);
      expect(await page.locator('[data-leaf]').evaluateAll((all) => all.every((leaf) => leaf.getAnimations().every((one) => (one as CSSTransition).transitionProperty !== 'transform')))).toBe(true);
    });
  });
});

test.describe('Second floor', () => {
  const at = (page: Page, progress: number) => scrollToPosition(page, 11.5 + 3 * progress);
  const down = (page: Page) => page.locator('[data-key]').evaluateAll((all) => all.flatMap((key, i) => ((key as HTMLElement).dataset.down === 'true' ? [i] : [])));

  test('the scroll holds down one key at a time', async ({ page }) => {
    await openStory(page, '/paris');
    await expect(page.locator('[data-key]')).toHaveCount(14);
    for (let progress = 0.05; progress < 1; progress += 0.09) {
      await at(page, progress);
      const real = await page.evaluate(() => scrollY / document.querySelector('.stage-ruler')!.getBoundingClientRect().height);
      const key = keyAt((real - 11.5) / 3);
      expect(await down(page)).toEqual(key === null ? [] : [key]);
    }
  });

  test('the key under the cursor goes down, and comes up again', async ({ page }) => {
    await openStory(page, '/paris');
    await at(page, 0);
    await page.mouse.move(640, 200);
    const box = (await boxes(page, '[data-key]'))[12]!;
    const up = box.top;
    await page.mouse.move(box.left + box.width / 2, box.top + 60);
    expect(await down(page)).toEqual([12]);
    await page.waitForTimeout(150);
    expect((await boxes(page, '[data-key]'))[12]!.top).toBeGreaterThan(up + 2);
    await page.mouse.move(640, 200);
    expect(await down(page)).toEqual([]);
  });

  test('the keyboard reaches both edges and the bottom', async ({ page }) => {
    for (const [width, height] of wide) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      await at(page, 0.5);
      const keys = await boxes(page, '[data-key]');
      expect(keys[0]!.left).toBeLessThanOrEqual(0.5);
      expect(keys[13]!.right).toBeGreaterThanOrEqual(width - 0.5);
      for (const key of keys) expect(key.bottom).toBeGreaterThanOrEqual(height - 0.5);
    }
  });

  test('no key stays down once the cursor is gone', async ({ page }) => {
    await openStory(page, '/paris');
    await at(page, 0);
    const box = (await boxes(page, '[data-key]'))[12]!;
    const key = [box.left + box.width / 2, box.top + 60] as const;
    await page.mouse.move(...key);
    expect(await down(page)).toEqual([12]);
    // The chapter leaves, the cursor moves, and the chapter comes back.
    await scrollToPosition(page, 15.5);
    await page.mouse.move(600, 200);
    await at(page, 0);
    expect(await down(page)).toEqual([]);
    // The cursor leaves the window.
    await page.mouse.move(...key);
    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave')));
    expect(await down(page)).toEqual([]);
    // The menu lies over the piano.
    await page.mouse.move(600, 200);
    await page.locator('[data-clock]').click();
    await page.mouse.move(...key);
    expect(await down(page)).toEqual([]);
  });

  test('the teacher can be seen on an upright phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openStory(page, '/paris');
    await at(page, 0.5);
    const [room] = await boxes(page, '[data-chapter="1500"] .plate');
    const teacher = room!.left + room!.width * (1700 / 2400);
    expect(teacher).toBeGreaterThan(60);
    expect(teacher).toBeLessThan(330);
    expect(room!.left).toBeLessThanOrEqual(0);
    expect(room!.right).toBeGreaterThanOrEqual(390);
  });

  test.describe('with reduced motion', () => {
    still();
    test('a key changes its color and does not move', async ({ page }) => {
      await openStory(page, '/paris');
      await at(page, 0);
      const look = () => page.locator('[data-key]').evaluateAll((all) => all.map((key) => ({ moved: getComputedStyle(key).transform, color: getComputedStyle(key).backgroundColor })));
      const before = await look();
      await page.evaluate(() => document.querySelectorAll<HTMLElement>('[data-key]').forEach((key) => (key.dataset.down = 'true')));
      await expect.poll(async () => (await look())[3]!.color).not.toBe(before[3]!.color);
      expect((await look()).map(({ moved }) => moved)).toEqual(before.map(({ moved }) => moved));
    });
  });
});

test.describe('The stairs', () => {
  const at = (page: Page, progress: number) => scrollToPosition(page, 14.5 + 3 * progress);
  /** The size of every flight in pixels, how far it has turned, and whether it is drawn. */
  const flights = (page: Page, selector = '[data-flight]') => page.locator(selector).evaluateAll((all) => all.map((one) => {
    const { a, b } = new DOMMatrix(getComputedStyle(one).transform);
    return { size: Math.hypot(a, b) * (one as HTMLElement).offsetWidth, turn: (Math.atan2(b, a) * 180) / Math.PI, drawn: getComputedStyle(one).visibility === 'visible' };
  }));

  test('the reader falls through the middle, and never sees an edge', async ({ page }) => {
    for (const [width, height] of [[1280, 800], [390, 844], [3440, 1000]] as const) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      let before: Awaited<ReturnType<typeof flights>> | undefined;
      const turned = Array.from({ length: 6 }, () => 0);
      for (let step = 0; step <= 10; step++) {
        await at(page, Math.min(step / 10, 0.999));
        const now = await flights(page);
        expect(now).toHaveLength(6);
        const drawn = now.filter((flight) => flight.drawn).sort((one, other) => other.size - one.size);
        expect(drawn[0]!.size).toBeGreaterThanOrEqual(Math.hypot(width, height));
        // The hole in the middle of each flight is filled by the next one, and the last by the hall.
        const [hall] = await flights(page, '[data-hall]');
        [...drawn, hall!].slice(1).forEach((next, i) => expect(next.size).toBeGreaterThanOrEqual(drawn[i]!.size / 1.9 - 1));
        if (before) {
          const last = before;
          now.forEach((flight, i) => {
            expect(flight.size).toBeGreaterThan(last[i]!.size);
            const turn = (flight.turn - last[i]!.turn + 540) % 360 - 180;
            expect(turn).toBeGreaterThan(0);
            turned[i]! += turn;
          });
        }
        before = now;
      }
      for (const turn of turned) expect(turn).toBeLessThanOrEqual(120);
    }
  });

  test('the caretaker is met on the way down', async ({ page }) => {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      for (const [progress, seen] of [[0.2, false], [0.48, true], [0.6, true], [0.9, false]] as const) {
        await at(page, progress);
        const [one] = await boxes(page, '[data-caretaker]');
        const [x, y] = [(one!.left + one!.right) / 2, (one!.top + one!.bottom) / 2];
        expect(one!.shown > 0.9 && x > 0 && x < width && y > 0 && y < height, `${width}x${height} at ${progress}`).toBe(seen);
      }
    }
  });

  test.describe('with reduced motion', () => {
    still();
    test('there are three still views', async ({ page }) => {
      await openStory(page, '/paris');
      const views = new Set<number>();
      for (const progress of [0.05, 0.15, 0.25, 0.42, 0.5, 0.58, 0.75, 0.85, 0.95]) {
        await at(page, progress);
        views.add(Math.round((await flights(page))[5]!.size));
      }
      expect(views.size).toBe(3);
    });
  });
});

test.describe('The terrace', () => {
  const at = (page: Page, progress: number) => scrollToPosition(page, 17.5 + 2.5 * progress);
  const standing = (page: Page) => page.locator('[data-chair]').evaluateAll((all) => all.flatMap((chair, i) => {
    const { opacity, transform } = getComputedStyle(chair);
    return Number(opacity) === 1 && transform === 'none' ? [i] : [];
  }));

  test('the chairs come out one after another, from the door outward', async ({ page }) => {
    await openStory(page, '/paris');
    await at(page, 0.05);
    expect(await standing(page)).toEqual([]);
    for (const progress of [0.3, 0.5, 0.7]) {
      await at(page, progress);
      const now = await standing(page);
      expect(now).toEqual(now.map((_, i) => i));
      expect(now.length).toBeGreaterThan(0);
      expect(now.length).toBeLessThan(12);
    }
    await at(page, 0.85);
    expect(await standing(page)).toHaveLength(12);
  });

  test('no chair stands on the words or beside the screen', async ({ page }) => {
    for (const [width, height] of wide) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      for (const progress of [0.45, 0.9]) {
        await at(page, progress);
        const words = await page.locator('[data-chapter="1930"] :is(h2, [data-line])').evaluateAll((all) => all.map((one) => {
          const range = document.createRange();
          range.selectNodeContents(one);
          const { left, right, top, bottom } = range.getBoundingClientRect();
          return { left, right, top, bottom };
        }));
        await at(page, 0.9);
        for (const chair of await boxes(page, '[data-chair]')) {
          expect(chair.left).toBeGreaterThanOrEqual(0);
          expect(chair.right).toBeLessThanOrEqual(width);
          for (const word of words) expect(chair.left < word.right && chair.right > word.left && chair.top < word.bottom && chair.bottom > word.top, `${width}x${height}`).toBe(false);
        }
      }
    }
  });

  test.describe('with reduced motion', () => {
    still();
    test('the chairs are folded, then open', async ({ page }) => {
      await openStory(page, '/paris');
      await at(page, 0.2);
      expect(await standing(page)).toEqual([]);
      await at(page, 0.85);
      expect(await standing(page)).toHaveLength(12);
    });
  });
});

for (const [progress, ink] of [[0.1, 'dark'], [0.48, 'dark'], [0.52, 'light'], [0.95, 'light']] as const) {
  test(`the last light goes while the four are outside, at ${progress}`, async ({ page }) => {
    await openStory(page, '/paris');
    const chapter = page.locator('[data-chapter="2140"]');
    await scrollToPosition(page, 20 + 4 * progress);
    await page.waitForTimeout(350);
    expect(await (await inkOf(page)).getAttribute('data-ink')).toBe(ink);
    for (const words of [chapter.locator('h2'), chapter.locator('[data-line]').first(), page.locator(`[data-clock] [data-ink="${ink}"]`), ...(await chapter.locator('.card-name, .card-role').all())]) {
      expect(await contrastOf(page, words)).toBeGreaterThan(4.5);
    }
  });
}

test.describe('Below', () => {
  const at = (page: Page, progress: number) => scrollToPosition(page, 24 + 3 * progress);

  test('the ground passes upward, from the pavement to the metro', async ({ page }) => {
    for (const [width, height] of wide) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      for (const [part, progress] of [0.05, 0.35, 0.65, 0.95].entries()) {
        await at(page, progress);
        const all = await boxes(page, '[data-layer]');
        expect(all.findIndex(({ top, bottom }) => top < height / 2 && bottom > height / 2), `at ${progress}`).toBe(part);
      }
      for (let progress = 0; progress <= 1; progress += 0.1) {
        await at(page, Math.min(progress, 0.999));
        const all = await boxes(page, '[data-layer]');
        expect(all[0]!.top).toBeLessThanOrEqual(0.5);
        expect(all[3]!.bottom).toBeGreaterThanOrEqual(height - 0.5);
        expect(Math.max(...all.map(({ left }) => left))).toBeLessThanOrEqual(0.5);
        expect(Math.min(...all.map(({ right }) => right))).toBeGreaterThanOrEqual(width - 0.5);
      }
    }
  });

  test('a lit train comes in at the end', async ({ page }) => {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      const train = async (progress: number) => {
        await at(page, progress);
        return (await boxes(page, '[data-train]'))[0]!;
      };
      expect((await train(0.75)).left).toBeGreaterThanOrEqual(width);
      const now = await train(0.9);
      expect(now.left).toBeLessThan(width / 2);
      expect(now.right).toBeGreaterThan(width / 2);
      expect(now.top).toBeGreaterThan(0);
      expect(now.top).toBeLessThan(height * 0.8);
    }
  });

  test.describe('with reduced motion', () => {
    still();
    test('the layers fade into each other', async ({ page }) => {
      await openStory(page, '/paris');
      const places = new Set<number>();
      for (let progress = 0.02; progress < 1; progress += 0.07) {
        await at(page, progress);
        const [ground] = await boxes(page, '[data-ground]');
        if (ground!.shown > 0) places.add(Math.round(ground!.top));
      }
      expect(places.size).toBe(4);
    });
  });
});

test.describe('The whole house', () => {
  const at = (page: Page, progress: number) => scrollToPosition(page, 27 + 2.5 * progress);
  /** Where a share of the height of the house is on the screen. */
  const house = async (page: Page) => {
    const [box] = await boxes(page, '[data-house]');
    return { ...box!, y: (share: number) => box!.top + box!.height * share, cover: (await boxes(page, '[data-whole]'))[0]!.shown };
  };

  test('it begins on the platform, shows the house, and ends on the roofs', async ({ page }) => {
    for (const [width, height] of wide) {
      await page.setViewportSize({ width, height });
      await openStory(page, '/paris');
      await at(page, 0.05);
      const start = await house(page);
      expect(start.cover).toBe(1);
      expect(start.left).toBeLessThanOrEqual(0.5);
      expect(start.right).toBeGreaterThanOrEqual(width - 0.5);
      expect(start.y(3510 / 4400)).toBeLessThan(height * 0.2);
      expect(start.bottom).toBeGreaterThanOrEqual(height - 0.5);

      await at(page, 0.6);
      const whole = await house(page);
      expect(whole.cover).toBe(1);
      expect(whole.top).toBeGreaterThanOrEqual(0);
      expect(whole.bottom).toBeLessThanOrEqual(height);
      expect(whole.height).toBeGreaterThan(height * (width > height ? 0.85 : 0.55));
      // The metro is not behind the words.
      const words = await page.locator('[data-chapter="0130"] h2, [data-chapter="0130"] [data-line]').evaluateAll((all) => all.map((one) => {
        const range = document.createRange();
        range.selectNodeContents(one);
        const { right, top } = range.getBoundingClientRect();
        return { right, top };
      }));
      for (const word of words) expect(whole.left > word.right || whole.bottom < word.top, `${width}x${height}`).toBe(true);

      await at(page, 0.8);
      expect((await house(page)).cover).toBe(0);
    }
  });

  test('the view only ever goes away from it', async ({ page }) => {
    await openStory(page, '/paris');
    let last = Infinity;
    for (let progress = 0; progress <= 0.7; progress += 0.07) {
      await at(page, progress);
      const { height } = await house(page);
      expect(height).toBeLessThanOrEqual(last + 0.5);
      last = height;
    }
  });

  test('every window across the street is lit at the end', async ({ page }) => {
    await openStory(page, '/paris');
    await at(page, 0.9);
    expect(await page.locator('[data-chapter="0130"] [data-window]').evaluateAll((all) => all.length > 5 && all.every((one) => (one as HTMLElement).dataset.lit === 'true'))).toBe(true);
  });

  test.describe('with reduced motion', () => {
    still();
    test('the house is one still picture', async ({ page }) => {
      await openStory(page, '/paris');
      const sizes = new Set<number>();
      for (const progress of [0.02, 0.2, 0.4, 0.6]) {
        await at(page, progress);
        sizes.add(Math.round((await house(page)).height));
      }
      expect(sizes.size).toBe(1);
    });
  });
});

test('a turned or narrowed screen gets its own layout at once', async ({ page }) => {
  for (const [position, selector, from, to] of [
    [28.5, '[data-house]', [390, 844], [844, 390]],
    [28.5, '[data-house]', [1280, 800], [600, 800]],
    [14.6, '[data-flight]', [3440, 1000], [1000, 1000]],
  ] as const) {
    await page.setViewportSize({ width: from[0], height: from[1] });
    await openStory(page, '/paris');
    await scrollToPosition(page, position);
    await page.setViewportSize({ width: to[0], height: to[1] });
    await page.waitForTimeout(400);
    const look = async () => (await boxes(page, selector)).map(({ left, top, width }) => [left, top, width].map(Math.round));
    const turned = await look();
    await scrollToPosition(page, position + 0.3);
    await scrollToPosition(page, position);
    const scrolled = await look();
    turned.flat().forEach((value, i) => expect(Math.abs(value - scrolled.flat()[i]!), `${from} to ${to}`).toBeLessThanOrEqual(3));
  }
});

test('the four leave room for the words and the level on the smallest screens', async ({ page }) => {
  for (const [width, height] of [[320, 568], [844, 390]] as const) {
    await page.setViewportSize({ width, height });
    await openStory(page, '/paris');
    for (const progress of [0.05, 0.3, 0.6, 0.95]) {
      await scrollToPosition(page, 20 + 4 * progress);
      await page.waitForTimeout(700);
      const title = await page.locator('[data-chapter="2140"] h2').evaluate((element) => element.getBoundingClientRect().top);
      const [level] = await boxes(page, '[data-level="light"]');
      for (const card of await boxes(page, '.card')) {
        expect(card.bottom, `${width}x${height} at ${progress}`).toBeLessThanOrEqual(title);
        expect(card.right <= level!.left || card.top >= level!.bottom, `level at ${width}x${height}, ${progress}`).toBe(true);
      }
    }
  }
});

test('enlarged words are never behind the chairs, and the chairs stand on the pavement', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openStory(page, '/paris');
  await scrollToPosition(page, 19.5);
  const pavement = await page.locator('[data-chapter="1930"] .plate').evaluate((plate) => { const { top, height } = plate.getBoundingClientRect(); return top + height * (848 / 1350); });
  for (const chair of await boxes(page, '[data-chair]')) expect(chair.bottom).toBeGreaterThanOrEqual(pavement);
  expect(await page.locator('.chairs').evaluate((chairs) => getComputedStyle(chairs).isolation)).toBe('isolate');
});

test('without JavaScript every chapter says its level once, and the whole house is shown', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/paris');
  for (const words of await page.locator('.words').all()) {
    const said = await words.locator('.chapter-level, h2').allTextContents();
    expect(new Set(said).size).toBe(said.length);
  }
  await expect(page.locator('[data-house] img')).toBeVisible();
  await context.close();
});
