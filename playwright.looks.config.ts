// Compares Berlin's screens with pictures taken before a change. The pictures stay on this computer.
import base from './playwright.config.ts';

const port = 4398;

export default {
  ...base,
  testDir: 'tests/looks',
  snapshotPathTemplate: '.baseline/{arg}{ext}',
  use: { ...base.use, baseURL: `http://127.0.0.1:${port}` },
  webServer: { ...base.webServer, command: `npx astro build --outDir .baseline/site && node tests/serve.ts ${port} .baseline/site`, url: `http://127.0.0.1:${port}` },
} as typeof base;
