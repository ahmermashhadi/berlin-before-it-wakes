import { expect, test, type Page } from '@playwright/test';
import { openKarachi, scrollToPosition } from './helpers.ts';

const position = (page: Page) => page.evaluate(() => scrollY / document.querySelector('.stage-ruler')!.getBoundingClientRect().height);
const button = (page: Page) => page.getByRole('button', { name: 'Hold to pour' });

/** Presses the button with the mouse and holds it. */
async function press(page: Page, from = 8.3) {
  await openKarachi(page);
  await scrollToPosition(page, from);
  const box = (await button(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
}

async function expectStopped(page: Page) {
  await page.waitForTimeout(50);
  const then = await position(page);
  expect(then).toBeGreaterThan(8.35);
  await page.waitForTimeout(300);
  expect(Math.abs((await position(page)) - then)).toBeLessThan(0.02);
}

test('holding moves the page gently, letting go stops it at once', async ({ page }) => {
  await press(page);
  const speed = await page.evaluate(async () => {
    const screen = document.querySelector('.stage-ruler')!.getBoundingClientRect().height;
    const [from, start] = [scrollY, performance.now()];
    while (scrollY < from + screen * 0.2) await new Promise(requestAnimationFrame);
    return (scrollY - from) / screen / ((performance.now() - start) / 1000);
  });
  await page.mouse.up();
  // Half a screen a second. A busy computer may be slower, never faster.
  expect(speed).toBeLessThan(0.6);
  await expectStopped(page);
});

const endings: Record<string, (page: Page) => Promise<unknown>> = {
  'letting go outside the button': async (page) => {
    await page.mouse.move(5, 5);
    await page.mouse.up();
  },
  'leaving the window': (page) => page.evaluate(() => dispatchEvent(new Event('blur'))),
  'switching to another tab': (page) =>
    page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }),
  'a second finger': (page) => page.evaluate(() => dispatchEvent(new PointerEvent('pointerdown', { pointerId: 99, isPrimary: false, pointerType: 'touch' }))),
  'turning the wheel': (page) => page.mouse.wheel(0, 10),
  'a cancelled touch': (page) => button(page).evaluate((element) => element.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }))),
};
for (const [name, end] of Object.entries(endings)) {
  test(`${name} stops the pour`, async ({ page }) => {
    await press(page);
    await expect.poll(() => position(page), { intervals: [20] }).toBeGreaterThan(8.4);
    await end(page);
    if (name === 'turning the wheel') await page.waitForTimeout(700); // The wheel's own scroll runs out first.
    await expectStopped(page);
  });
}

test('holding never goes past the cup', async ({ page }) => {
  await press(page, 9.4);
  await page.waitForTimeout(2000);
  expect(await position(page)).toBeGreaterThan(9.7);
  expect(await position(page)).toBeLessThanOrEqual(9.76);
  await page.mouse.up();
});

test('Space pours while the button has the focus, and scrolls as usual elsewhere', async ({ page }) => {
  await openKarachi(page);
  await scrollToPosition(page, 8.3);
  await button(page).focus();
  await page.keyboard.down('Space');
  await page.waitForTimeout(400);
  await page.keyboard.up('Space');
  const poured = await position(page);
  expect(poured).toBeGreaterThan(8.4);
  expect(poured).toBeLessThan(8.7);
  await expectStopped(page);
  await button(page).blur();
  await page.keyboard.press('Space');
  await expect.poll(() => position(page)).toBeGreaterThan(poured + 0.5);
});

test('the button leaves when the cup is full, and is not there for the keyboard either', async ({ page }) => {
  await openKarachi(page);
  await scrollToPosition(page, 8.5);
  await expect(button(page)).toBeInViewport();
  await scrollToPosition(page, 10);
  await expect(button(page)).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('a finger pours, and the button covers no words', async ({ page }) => {
    await openKarachi(page);
    await scrollToPosition(page, 8.3);
    const box = (await button(page).boundingBox())!;
    const title = (await page.locator('#title-0542').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(title.y);
    expect(box.height).toBeGreaterThanOrEqual(44);
    const touch = await page.context().newCDPSession(page);
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await page.waitForTimeout(400);
    // A finger is never quite still. That must not turn into a scroll.
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x, y: point.y - 30 }] });
    await page.waitForTimeout(200);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expectStopped(page);
    expect(await position(page)).toBeLessThan(8.8);
  });
});

test('a key held past the full glass does not scroll the page on', async ({ page }) => {
  await openKarachi(page);
  await scrollToPosition(page, 9.4);
  await button(page).focus();
  // A held key repeats, also after the button has left.
  for (let i = 0; i < 40; i++) {
    await page.keyboard.down('Space');
    await page.waitForTimeout(40);
  }
  await expect(button(page)).toHaveCount(0);
  expect(await position(page)).toBeLessThanOrEqual(9.76);
  await page.keyboard.up('Space');
  // The next press is an ordinary one again.
  await page.keyboard.press('Space');
  await expect.poll(() => position(page)).toBeGreaterThan(10.2);
});
