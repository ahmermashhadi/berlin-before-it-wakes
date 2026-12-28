import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { clock, contrastOf, openStory } from './helpers.ts';

const bands = (page: Page) => page.locator('[data-band]');
const begins = (page: Page) => bands(page).evaluateAll((all) => all.map((band) => band.getBoundingClientRect()).map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) })));
const light = (page: Page) => page.locator('[data-day]').evaluateAll((all) => all.map((day) => Number(getComputedStyle(day).opacity)));

/** Paris, Berlin, Prague, Istanbul, Karachi, Tokyo: from west to east. */
const sideBySide = [0, 213, 427, 640, 853, 1067].map((x) => ({ x, y: 0 }));

async function openFront(page: Page, moment = '2027-12-28T10:00:00Z') {
  await page.clock.install({ time: new Date(moment) });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.clock.runFor(1500);
}

test('every city shows its own time and light, and both go on', async ({ page }) => {
  await openFront(page, '2027-12-28T03:30:20Z');
  await expect(page.locator('[data-band] h2')).toHaveText(['Paris', 'Berlin', 'Prague', 'Istanbul', 'Karachi', 'Tokyo']);
  await expect(page.locator('[data-time]')).toHaveText(['04:30', '04:30', '04:30', '06:30', '08:30', '12:30']);
  await expect.poll(() => light(page)).toEqual([0, 0, 0, 0, 1, 1]);
  await page.clock.runFor(60_000);
  await expect(page.locator('[data-time]')).toHaveText(['04:31', '04:31', '04:31', '06:31', '08:31', '12:31']);
  await page.clock.fastForward('10:30:00');
  await expect(page.locator('[data-time]')).toHaveText(['15:01', '15:01', '15:01', '17:01', '19:01', '23:01']);
  await expect.poll(async () => (await light(page)).slice(3)).toEqual([1, 0, 0]);
});

test('bands stand side by side on a wide screen and on top of each other on a phone', async ({ page }) => {
  await openFront(page);
  expect(await begins(page)).toEqual(sideBySide);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => begins(page)).toEqual([0, 141, 281, 422, 563, 703].map((y) => ({ x: 0, y })));
});

test('a band widens under the cursor, and gives way again', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(200, 400);
  await expect.poll(async () => (await begins(page))[1]!.x).toBeGreaterThan(270);
  await page.mouse.move(1200, 400);
  await expect.poll(async () => (await begins(page))[1]!.x).toBeLessThan(205);
});

// Each is opened in the light its story does not begin in, so that light has to turn.
for (const [name, index, path, start, moment, begins] of [
  ['Paris', 0, '/paris', '05:10', '2027-12-28T11:00:00Z', '0'],
  ['Berlin', 1, '/berlin', '04:00', '2027-12-28T11:00:00Z', '0'],
  ['Prague', 2, '/prague', '06:40', '2027-12-28T11:00:00Z', '0'],
  ['Istanbul', 3, '/istanbul', '17:50', '2027-12-28T22:00:00Z', '1'],
  ['Karachi', 4, '/karachi', '04:45', '2027-12-28T08:00:00Z', '0'],
  ['Tokyo', 5, '/tokyo', '15:20', '2027-12-28T15:00:00Z', '1'],
] as const) {
  test(`${name} opens to the whole screen, and its clock runs to the start of the story`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(moment));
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
    expect(day).toBe(begins);
    // The story takes over in the same place. Its layers stand slightly lower, which the picture allows for.
    const same = (await clock(page).boundingBox())!;
    for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(same[side] - digits[side])).toBeLessThan(1.5);
    const street = (await page.locator('.stage-empty .plate').first().boundingBox())!;
    for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(street[side] - plate[side])).toBeLessThan(6);
  });

  test(`${name}'s street does not jump when the story takes over`, async ({ page }) => {
    for (const [width, height] of [[1280, 800], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      const picture = async () => {
        // The layers of the street, or the pictures of the front page, are all drawn.
        await expect(page.locator('[data-until]')).toHaveCount(0);
        await page.evaluate(async () => {
          await Promise.all([...document.querySelectorAll<HTMLImageElement>('[data-band] img, .stage[data-visible="true"] img')].map((image) => image.decode()));
          for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
        });
        return sharp(await page.screenshot()).removeAlpha().raw().toBuffer();
      };
      await openStory(page, path);
      // The ground under the words is part of them, except in Paris, where it stands on its own.
      await page.addStyleTag({ content: '[data-opening], .bar, .shade, .words, .footing { visibility: hidden !important; }' });
      await page.waitForLoadState('networkidle');
      const story = await picture();
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: `.label, header { visibility: hidden; } [data-day] { opacity: ${begins} !important; } [data-band]:nth-of-type(${index + 1}) { --at: 0 !important; --size: 1 !important; z-index: 1; } * { transition: none !important; }` });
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
  await expect.poll(() => begins(page)).toEqual(sideBySide);
  // What a kept page goes through.
  await page.evaluate(() => {
    addEventListener('click', (event) => event.isTrusted || event.preventDefault());
    document.querySelector('[data-band]')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    setTimeout(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })), 300);
  });
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/:\d+\/$/);
  expect(await begins(page)).toEqual(sideBySide);
  await expect(page.locator('[data-corner]')).toBeHidden();
  await expect(page.locator('.label').first()).toHaveCSS('opacity', '1');
});

test('the keyboard goes to a city at once', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => new MutationObserver(() => sessionStorage.setItem('opened', 'yes')).observe(document.querySelector('[data-front]')!, { attributeFilter: ['data-opening'] }));
  await page.getByRole('link', { name: /Karachi/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/karachi$/);
  expect(await page.evaluate(() => sessionStorage.getItem('opened'))).toBeNull();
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
      expect(words).toHaveLength(14);
      // The smallest phone scrolls a little. Places are measured on the page, not on the screen.
      const tall = await page.evaluate(() => document.documentElement.scrollHeight);
      const boxes: { x: number; y: number; width: number; height: number }[] = [];
      for (const word of words) {
        await word.scrollIntoViewIfNeeded();
        expect(await contrastOf(page, word)).toBeGreaterThan(4.5);
        const box = (await word.boundingBox())!;
        box.y += await page.evaluate(() => scrollY);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y + box.height).toBeLessThanOrEqual(tall);
        boxes.push(box);
      }
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1).toBe(false)));
    });
  }
}

test('nothing is cut off or overlaps with text twice as large', async ({ page }) => {
  for (const [width, height] of [[1280, 800], [390, 844], [320, 568], [844, 390]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.addStyleTag({ content: 'html { font-size: 200% }' });
    await page.waitForTimeout(700);
    const tall = await page.evaluate(() => document.documentElement.scrollHeight);
    const boxes = await page.locator('h1, header a, h2, [data-time]').evaluateAll((all) => all.map((word) => { const { x, y, right, bottom } = word.getBoundingClientRect(); return { x, y, right, bottom }; }));
    boxes.forEach((a, i) => {
      expect(a.x >= 0 && a.right <= width && a.bottom <= tall).toBe(true);
      boxes.slice(i + 1).forEach((b) => expect(a.x < b.right && b.x < a.right && a.y < b.bottom - 1 && b.y < a.bottom - 1).toBe(false));
    });
  }
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  for (const city of ['karachi', 'istanbul', 'paris']) test(`${city} fades in without anything moving`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-12-28T22:00:00Z'));
    await page.goto('/');
    await page.evaluate(() => {
      const seen = new Set<string>();
      const faint = new Set<number>();
      (window as unknown as { seen: Set<string> }).seen = seen;
      const look = () => {
        document.querySelectorAll('[data-band]:not([data-copy])').forEach((band) => seen.add(getComputedStyle(band).transform));
        const copy = document.querySelector('[data-copy]');
        if (copy) faint.add(Number(getComputedStyle(copy).opacity));
        const day = copy?.querySelector('[data-day]');
        if (copy) sessionStorage.setItem('day', day ? getComputedStyle(day).opacity : 'none');
        requestAnimationFrame(look);
      };
      look();
      addEventListener('pagehide', () => {
        sessionStorage.setItem('seen', String(seen.size));
        sessionStorage.setItem('between', String([...faint].filter((opacity) => opacity > 0 && opacity < 1).length));
      });
    });
    await page.locator(`[data-band="${city}"] h2`).dispatchEvent('click', { detail: 1 });
    await expect(page).toHaveURL(new RegExp(`/${city}$`));
    expect(await page.evaluate(() => sessionStorage.getItem('seen'))).toBe('6');
    expect(await page.evaluate(() => sessionStorage.getItem('day'))).toBe(city === 'istanbul' ? '1' : 'none');
    expect(Number(await page.evaluate(() => sessionStorage.getItem('between')))).toBeGreaterThan(3);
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

test.describe('when the story does not come', () => {
  /** Opens Berlin and waits until the page has asked for a story that never answers. */
  async function openInVain(page: Page, stopped = false) {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    let asked = 0;
    await page.route('**/berlin', (route) => {
      if (route.request().isNavigationRequest()) asked++;
    });
    // Set up before, because nothing can be run on a page that is about to leave.
    if (stopped) await page.evaluate(() => document.addEventListener('click', () => setTimeout(() => stop(), 2000), { once: true }));
    await page.locator('[data-band="berlin"] h2').click({ noWaitAfter: true });
    await expect.poll(() => asked).toBe(1);
    if (stopped) await page.waitForTimeout(1500);
    return () => asked;
  }
  const whole = async (page: Page) => {
    await expect(page.locator('[data-front]')).not.toHaveAttribute('data-opening');
    await expect(page.locator('.label').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-corner]')).toBeHidden();
  };

  test('Escape brings the cities back', async ({ page }) => {
    await openInVain(page);
    await page.keyboard.press('Escape');
    await whole(page);
    await page.unroute('**/berlin');
    await page.locator('[data-band="berlin"] h2').click();
    await expect(page).toHaveURL(/\/berlin$/);
  });

  test('Escape also stops a city that is still opening', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-band="berlin"] h2').click({ noWaitAfter: true });
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    await whole(page);
    await page.waitForTimeout(1300);
    await expect(page).toHaveURL(/:\d+\/$/);
  });

  test('another click asks for the story again', async ({ page }) => {
    const asked = await openInVain(page, true);
    await page.mouse.click(640, 400);
    await expect.poll(asked).toBe(2);
  });

  test('after a while the cities return by themselves', async ({ page }) => {
    await openInVain(page, true);
    await expect(page.locator('[data-front]')).not.toHaveAttribute('data-opening', { timeout: 12_000 });
    await whole(page);
  });
});

// A place in each street that is bright in every frame, also under the shade of the title: Berlin's right lamp, Istanbul's evening sky, Prague's lamp, Tokyo's gray sky and a chimney in Paris.
for (const [city, left, top, bright] of [['berlin', 1170, 458, 110], ['istanbul', 905, 270, 110], ['prague', 893, 452, 45], ['tokyo', 700, 300, 110], ['paris', 904, 288, 45]] as const) test(`on a slow first visit to ${city} the street stays in view until the story has drawn its own`, async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  const session = await page.context().newCDPSession(page);
  await session.send('Network.enable');
  await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 100_000 });
  const frames: string[] = [];
  session.on('Page.screencastFrame', ({ data, sessionId }) => {
    frames.push(data);
    void session.send('Page.screencastFrameAck', { sessionId });
  });
  await page.locator(`[data-band="${city}"] h2`).click({ noWaitAfter: true });
  // The street has slid into place, and with it the lamp, once the clock has arrived in its corner.
  await page.waitForFunction(() => {
    const corner = document.querySelector<HTMLElement>('[data-corner]')!;
    return !corner.hidden && corner.getAnimations().length === 0;
  });
  await session.send('Page.startScreencast', { format: 'jpeg', quality: 60 });
  await page.waitForURL(new RegExp(`/${city}$`));
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await session.send('Page.stopScreencast');
  expect(frames.length).toBeGreaterThan(5);
  const spots = await Promise.all(frames.map(async (frame) => {
    const picture = sharp(Buffer.from(frame, 'base64'));
    const { width } = await picture.metadata();
    const share = width! / 1280;
    // Cut out first: stats() looks at the picture as it came in.
    const spot = await picture.extract({ left: Math.round(left * share), top: Math.round(top * share), width: Math.round(16 * share), height: Math.round(16 * share) }).png().toBuffer();
    const { channels } = await sharp(spot).stats();
    return channels[0]!.mean;
  }));
  expect(Math.min(...spots), spots.map(Math.round).join(' ')).toBeGreaterThan(bright);
});

/** Every city that was ever planned. */
const planned = ['Mexico City', 'Reykjavík', 'Paris', 'Berlin', 'Prague', 'Istanbul', 'Karachi', 'Tokyo'];
const seven = planned.filter((name) => name !== 'Reykjavík');

/** Serves the real page with other cities on it. Every band is a copy of one that exists. */
async function serveNames(page: Page, names: string[]) {
  await page.route(/:\d+\/$/, async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const bands = html.match(/<a [^>]*data-band=[\s\S]*?<\/a>/g)!;
    const copies = names.map((name, i) =>
      bands[i % bands.length]!
        .replace(/(<h2[^>]*>)[^<]*/, `$1${name}`)
        .replace(/--at:[^;]*;--size:[^"]*/, `--at:${i / names.length};--size:${1 / names.length}`));
    const letters = Math.max(...names.flatMap((name) => name.split(' ')).map((word) => word.length));
    const body = html
      .replace(bands.join(''), copies.join(''))
      .replace(/--count:\d+;--letters:\d+/, `--count:${names.length};--letters:${letters}`);
    await route.fulfill({ response, body });
  });
  await page.goto('/');
  await expect(bands(page)).toHaveCount(names.length);
  await expect(page.locator('[data-time]').first()).toBeVisible();
}
const linesOf = (page: Page, name: string) => page.locator('h2', { hasText: name }).evaluate((title) => {
  const range = document.createRange();
  range.selectNodeContents(title);
  return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size;
});

for (const count of [3, 6, 7, 8]) {
  test(`the names of ${count} cities stay within their bands on a wide screen`, async ({ page }) => {
    await serveNames(page, count === 7 ? seven : planned.slice(0, count));
    const cut = await page.evaluate((count) => {
      const all = [...document.querySelectorAll<HTMLElement>('[data-band]')];
      all.forEach((band) => (band.style.transition = 'none'));
      const cut: string[] = [];
      for (let wide = -1; wide < count; wide++) {
        const sum = count + (wide < 0 ? 0 : 0.45);
        let at = 0;
        all.forEach((band, i) => {
          const size = (i === wide ? 1.45 : 1) / sum;
          band.style.setProperty('--at', String(at));
          band.style.setProperty('--size', String(size));
          at += size;
        });
        all.forEach((band, i) => {
          const end = all[i + 1]?.getBoundingClientRect().x ?? innerWidth;
          for (const word of band.querySelectorAll('h2, time')) if (word.getBoundingClientRect().right > end) cut.push(`${band.textContent}, ${wide} wide`);
        });
      }
      return cut;
    }, count);
    expect(cut).toEqual([]);
  });
}

test('seven names are large on a wide screen, and their times stand in one line', async ({ page }) => {
  await serveNames(page, seven);
  expect(await linesOf(page, 'Mexico City')).toBe(2);
  expect(await linesOf(page, 'Paris')).toBe(1);
  expect(await page.locator('h2').first().evaluate((name) => parseFloat(getComputedStyle(name).fontSize))).toBeGreaterThanOrEqual(36);
  const tops = await page.locator('[data-time]').evaluateAll((all) => all.map((time) => time.getBoundingClientRect().top));
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1);
});

test('seven cities fit on a phone, and a small one scrolls a little', async ({ page }) => {
  for (const [width, height, tall] of [[390, 844, 844], [360, 640, 728], [320, 568, 728]] as const) {
    await page.setViewportSize({ width, height });
    await serveNames(page, seven);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(tall);
    expect(await linesOf(page, 'Mexico City')).toBe(1);
    for (const large of [false, true]) {
      if (large) await page.addStyleTag({ content: 'html { font-size: 200% }' });
      await page.waitForTimeout(700);
      const boxes = await page.locator('h1, header a, h2, [data-time]').evaluateAll((all) => all.map((word) => { const { x, y, right, bottom } = word.getBoundingClientRect(); return { x, y, right, bottom }; }));
      boxes.forEach((a, i) => {
        expect(a.x >= 0 && a.right <= width && a.bottom <= tall).toBe(true);
        boxes.slice(i + 1).forEach((b) => expect(a.x < b.right && b.x < a.right && a.y < b.bottom - 1 && b.y < a.bottom - 1, `${width}, ${large}: ${JSON.stringify([a, b])}`).toBe(false));
      });
    }
  }
});

test('a city opens from where it is on a page that has been scrolled', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await serveNames(page, seven);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => scrollTo(0, 999));
  expect(await page.evaluate(() => scrollY)).toBe(88);
  const band = bands(page).nth(5);
  const before = (await band.boundingBox())!.y;
  await page.evaluate(() => {
    const band = document.querySelectorAll('[data-band]')[5]!;
    const seen: number[] = [];
    Object.assign(window, { seen });
    const look = () => { seen.push(band.getBoundingClientRect().top); requestAnimationFrame(look); };
    document.addEventListener('click', look, { once: true, capture: true });
  });
  await page.route('**/{paris,berlin,prague,istanbul,karachi,tokyo}', () => {});
  await band.locator('h2').click({ noWaitAfter: true });
  await expect.poll(() => band.evaluate((one) => one.getBoundingClientRect().top)).toBeLessThan(before - 5); // On its way.
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  expect(Math.abs(seen[0]! - before)).toBeLessThan(2);
  const end = await band.evaluate((one) => {
    one.getAnimations().forEach((animation) => animation.finish());
    return one.getBoundingClientRect().top;
  });
  expect(Math.abs(end)).toBeLessThan(1);
  expect(await band.evaluate((one) => [one.style.getPropertyValue('--at'), one.style.getPropertyValue('--size')].map(Number))).toEqual([88 / 728, 640 / 728]);
  expect(await page.evaluate(() => scrollY)).toBe(88);
  await page.keyboard.press('Escape');
  await expect.poll(async () => Math.abs((await band.boundingBox())!.y - before)).toBeLessThan(1);
  expect(await page.evaluate(() => scrollY)).toBe(88);
});
