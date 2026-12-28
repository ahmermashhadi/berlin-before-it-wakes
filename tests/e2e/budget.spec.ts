import { expect, test } from '@playwright/test';

for (const path of ['/', '/berlin', '/karachi', '/istanbul', '/tokyo', '/prague', '/paris']) {
  for (const { name, width, height, limit } of [
    { name: 'desktop', width: 1440, height: 900, limit: 1_500_000 },
    { name: 'phone', width: 390, height: 844, limit: 800_000 },
  ]) {
    test(`the first view of ${path} on ${name} stays within its size limit`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      let bytes = 0;
      const session = await page.context().newCDPSession(page);
      await session.send('Network.enable');
      session.on('Network.loadingFinished', (event) => (bytes += event.encodedDataLength));
      await page.goto(path, { waitUntil: 'load' });
      expect(bytes).toBeGreaterThan(50_000);
      expect(bytes).toBeLessThan(limit);
      console.log(`${path} ${name}: ${Math.round(bytes / 1000)} KB before load`);
    });
  }
}
