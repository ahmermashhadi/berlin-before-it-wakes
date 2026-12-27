import { expect, test, type Page } from '@playwright/test';
import { clock, contrastOf, openKarachi, openStory, scrollToPosition } from './helpers.ts';

const sizes = [[390, 844], [844, 390], [1280, 800]] as const;

test.describe('burns road', () => {
  const dishes = (page: Page) =>
    page.locator('[data-dish]').evaluateAll((all) =>
      all.map((dish) => dish.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })),
    );
  const middle = async (page: Page) => (await dishes(page))[4]!;

  for (const [width, height] of sizes) {
    test(`nine dishes stand in a grid, then the middle one opens at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openKarachi(page);
      await scrollToPosition(page, 23.6);
      const grid = await dishes(page);
      expect(grid).toHaveLength(9);
      grid.forEach((dish, i) => {
        expect(dish.left).toBeGreaterThanOrEqual(0);
        expect(dish.right).toBeLessThanOrEqual(width);
        expect(dish.top).toBeGreaterThanOrEqual(0);
        expect(dish.bottom).toBeLessThanOrEqual(height);
        for (const other of grid.slice(0, i))
          expect(dish.left >= other.right || dish.right <= other.left || dish.top >= other.bottom || dish.bottom <= other.top).toBe(true);
      });

      await scrollToPosition(page, 25.2);
      const open = await middle(page);
      expect(open.left).toBeLessThanOrEqual(0.5);
      expect(open.top).toBeLessThanOrEqual(0.5);
      expect(open.right).toBeGreaterThanOrEqual(width - 0.5);
      expect(open.bottom).toBeGreaterThanOrEqual(height - 0.5);

      await scrollToPosition(page, 23.6);
      expect(await dishes(page)).toEqual(grid);
    });
  }

  test('the open dish still fills the screen after the phone is turned', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openKarachi(page);
    await scrollToPosition(page, 25.2);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(async () => (await middle(page)).right).toBeGreaterThanOrEqual(843.5);
    const open = await middle(page);
    expect(open.left).toBeLessThanOrEqual(0.5);
    expect(open.bottom).toBeGreaterThanOrEqual(389.5);
  });

  test('the line is readable over the open dish', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 25.2);
    expect((await middle(page)).right).toBeGreaterThan(1279);
    expect(await contrastOf(page, page.locator('[data-chapter="2100"] [data-line]'))).toBeGreaterThan(4.5);
  });

  test.describe('with reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('the grid fades in, then the one dish, and nothing travels', async ({ page }) => {
      await openKarachi(page);
      const seen = new Map<string, number>();
      for (let at = 22.52; at < 25.2; at += 0.12) {
        await scrollToPosition(page, at);
        const shown = await page.locator('[data-dishes]').evaluate((element) => Number(getComputedStyle(element).opacity));
        const place = JSON.stringify(await middle(page));
        seen.set(place, Math.max(seen.get(place) ?? 0, shown));
      }
      expect([...seen.values()]).toEqual([1, 1]);
      expect((await middle(page)).right).toBeGreaterThan(1279);
    });
  });
});

test.describe('start now', () => {
  test.use({ timezoneId: 'America/New_York' });
  const line = (page: Page) => page.locator('[data-now]');
  const openAt = async (page: Page, time: string) => {
    await page.clock.install({ time: new Date(time) });
    await openKarachi(page);
  };

  test("the opening tells Karachi's time and starts there", async ({ page }) => {
    await openAt(page, '2027-04-01T09:20:10Z');
    await expect(line(page)).toHaveText('It is 14:20 in Karachi. Start here.');
    await page.clock.fastForward(60_000);
    await expect(line(page)).toHaveText('It is 14:21 in Karachi. Start here.');
    await page.getByRole('button', { name: 'Start here' }).click();
    await expect(clock(page)).toHaveText('14:21');
    await expect.poll(() => page.locator('[data-cover]').evaluate((cover) => getComputedStyle(cover).opacity)).toBe('0');
  });

  for (const [time, shown] of [['2027-03-31T23:44:30Z', '04:44'], ['2027-04-01T19:00:00Z', '00:00'], ['2027-04-01T02:30:00Z', '07:30'], ['2027-03-31T23:45:00Z', '04:45']] as const) {
    test(`it also finds ${shown}`, async ({ page }) => {
      await openAt(page, time);
      await expect(line(page)).toContainText(`It is ${shown} in Karachi.`);
      await page.getByRole('button', { name: 'Start here' }).press('Enter');
      await expect(clock(page)).toHaveText(shown);
      const position = await page.evaluate(() => scrollY / innerHeight);
      if (shown === '04:44') expect(position).toBeGreaterThan(28);
      if (shown === '04:45') expect(position).toBeLessThan(0.1);
    });
  }

  test('the button leaves with the title', async ({ page }) => {
    await openAt(page, '2027-04-01T09:20:10Z');
    await expect(page.getByRole('button', { name: 'Start here' })).toBeVisible();
    await scrollToPosition(page, 1.5);
    await expect(page.getByRole('button', { name: 'Start here' })).toHaveCount(0);
  });

  test('Berlin has no such line', async ({ page }) => {
    await openStory(page);
    await expect(line(page)).toHaveCount(0);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('the line is not shown', async ({ page }) => {
      await page.goto('/karachi');
      await expect(line(page)).toBeHidden();
    });
  });
});

test.describe('the loop', () => {
  const layers = (page: Page, id: string) =>
    page.locator(`[data-chapter="${id}"] [data-street] .plate`).evaluateAll((plates) => plates.map((plate) => JSON.stringify(plate.getBoundingClientRect())));

  test('the last picture is the first one, with four windows lit', async ({ page }) => {
    await openKarachi(page);
    const first = await layers(page, '0445');
    expect(first).toHaveLength(4);
    for (const at of [28.5, 29.4]) {
      await scrollToPosition(page, at);
      expect(await layers(page, 'again')).toEqual(first);
      await expect(page.locator('[data-chapter="again"] [data-window][data-lit="true"]')).toHaveCount(4);
    }
  });

  test('Begin again returns to the start without a break in the picture', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 29);
    await page.evaluate(() => {
      const seen: { street: number; title: number; cover: number; position: number }[] = [];
      Object.assign(window, { seen });
      const opacity = (element: Element | null) => (element ? Number(getComputedStyle(element).opacity) : NaN);
      const look = () => {
        const stage = [...document.querySelectorAll('.stage[data-visible="true"]')].at(-1)!;
        seen.push({
          street: opacity(stage.querySelector('[data-street]')) * opacity(stage),
          title: opacity(stage.querySelector('[data-opening]')),
          cover: opacity(document.querySelector('[data-cover]')),
          position: scrollY / innerHeight,
        });
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await page.getByRole('link', { name: 'Begin again' }).click();
    await expect(clock(page)).toHaveText('04:45');
    await expect.poll(() => page.locator('[data-opening]').evaluate((title) => getComputedStyle(title).opacity)).toBe('1');
    const seen = await page.evaluate(() => (window as unknown as { seen: { street: number; title: number; cover: number; position: number }[] }).seen);
    expect(seen.every(({ street, cover }) => street === 1 && cover === 0)).toBe(true);
    expect(seen.at(-1)!.position).toBe(0);
    // The title comes in over several frames.
    expect(seen.filter(({ title }) => title > 0 && title < 1).length).toBeGreaterThan(5);
    await expect(page).toHaveURL(/\/karachi$/);
  });

  test('Begin again by keyboard moves the focus to the title', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 29);
    await page.getByRole('link', { name: 'Begin again' }).press('Enter');
    await expect(page.locator('h1')).toBeFocused();
    await expect(clock(page)).toHaveText('04:45');
  });

  test('the footer can be reached after the last chapter', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 99);
    await expect(page.getByText('Made in Karachi, between two nights.')).toBeInViewport();
    await page.getByRole('link', { name: 'About this story' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('main')).toContainText('Karachi');
    await expect(page.getByRole('main')).toContainText('Berlin');
  });
});

test('on a phone held sideways the opening stays clear of the sound button and on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openKarachi(page);
  const sound = (await page.getByRole('button', { name: 'Sound' }).boundingBox())!;
  const title = (await page.locator('h1').boundingBox())!;
  const start = (await page.getByRole('button', { name: 'Start here' }).boundingBox())!;
  expect(title.y).toBeGreaterThanOrEqual(sound.y + sound.height - 12); // The button has 12 pixels of empty room.
  expect(start.y + start.height).toBeLessThanOrEqual(390);
});

test('Begin again keeps its distance from the last sentence', async ({ page }) => {
  await openKarachi(page);
  await scrollToPosition(page, 29);
  const words = (await page.locator('[data-chapter="again"] [data-line]').boundingBox())!;
  const link = (await page.getByRole('link', { name: 'Begin again' }).boundingBox())!;
  expect(link.y - (words.y + words.height)).toBeGreaterThanOrEqual(16);
});

for (const [width, height] of [[320, 568], [390, 664], [390, 844], [430, 932], [768, 1024], [844, 390], [1280, 800]] as const) {
  test(`all four lit windows can be seen at the end at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openKarachi(page);
    await scrollToPosition(page, 29);
    const words = (await page.locator('#title-again').boundingBox())!;
    const beside = (await page.locator('[data-chapter="again"] [data-line]').evaluate((line) => {
      const range = document.createRange();
      range.selectNodeContents(line);
      return range.getBoundingClientRect().right;
    }));
    const lit = await page.locator('[data-chapter="again"] [data-always]').evaluateAll((all) => all.map((pane) => pane.getBoundingClientRect()).map(({ left, right, top, bottom }) => ({ left, right, top, bottom })));
    expect(lit).toHaveLength(4);
    for (const pane of lit) {
      expect(pane.left).toBeGreaterThanOrEqual(0);
      expect(pane.right).toBeLessThanOrEqual(width);
      expect(pane.top).toBeGreaterThanOrEqual(0);
      expect(pane.bottom <= words.y || pane.left >= beside).toBe(true);
    }
  });
}
