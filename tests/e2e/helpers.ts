import { expect, type Page } from '@playwright/test';

/** Opens the story and waits until the scroll runtime is running. */
export async function openStory(page: Page, url = '/') {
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
