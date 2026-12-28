// Scrolls a whole story on a processor slowed down four times: node scripts/measure-scroll.ts [path]
// Run `npm run build` first.
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const path = process.argv[2] ?? '/berlin';
const port = 4397;
const server = spawn('node', ['tests/serve.ts', String(port)], { stdio: 'inherit' });
await new Promise((done) => setTimeout(done, 500));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const blank = await browser.newPage();
  const rate = await blank.evaluate(
    () => new Promise<number>((done) => {
      let frames = 0;
      const start = performance.now();
      const step = () => (frames++, performance.now() - start < 2000 ? requestAnimationFrame(step) : done(frames / 2));
      step();
    }),
  );
  console.log(`blank page: ${Math.round(rate)} fps`);
  await blank.close();

  for (const { name, width, height, phone } of [
    { name: 'desktop', width: 1280, height: 800, phone: false },
    { name: 'phone', width: 390, height: 844, phone: true },
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 3 : 1 });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}${path}`);
    await page.waitForTimeout(500);
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const result = await page.evaluate(async () => {
      const long: string[] = [];
      let where = 0;
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => long.push(`${Math.round(entry.duration)} ms at ${where.toFixed(1)}`))).observe({ entryTypes: ['longtask'] });
      const screen = document.querySelector('.stage-ruler')!.getBoundingClientRect().height;
      const end = document.documentElement.scrollHeight / screen - 1;
      const frames: { ms: number; at: number }[] = [];
      const start = performance.now();
      let last = start;
      await new Promise<void>((done) => {
        const step = (now: number) => {
          const share = Math.min(1, (performance.now() - start) / 20_000);
          where = share * end;
          scrollTo(0, where * screen);
          frames.push({ ms: now - last, at: where });
          last = now;
          if (share < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      });
      const counted = frames.slice(2);
      const worst = counted.reduce((a, b) => (b.ms > a.ms ? b : a));
      return {
        fps: Math.round(1000 / (counted.reduce((sum, frame) => sum + frame.ms, 0) / counted.length)),
        worst: `${Math.round(worst.ms)} ms at ${worst.at.toFixed(1)}`,
        long,
      };
    });
    console.log(`${name}: ${result.fps} fps, worst frame ${result.worst}, tasks over 50 ms: ${result.long.join(', ') || 'none'}`);
    await context.close();
  }
} finally {
  await browser.close();
  server.kill();
}
