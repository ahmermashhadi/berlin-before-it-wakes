// Fails when the bread frames are incomplete or too heavy.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { bread } from '../src/content/berlin/chapters.ts';

const limits = [
  { set: bread.desktop, megabytes: 8 },
  { set: bread.phone, megabytes: 3 },
];
let ok = true;
for (const { set, megabytes } of limits) {
  const folder = join('public', set.path);
  const files = readdirSync(folder).filter((name) => /^\d{3}\.webp$/.test(name));
  const size = files.reduce((sum, name) => sum + statSync(join(folder, name)).size, 0) / 1e6;
  const fits = files.length === set.count && size <= megabytes;
  ok &&= fits;
  console.log(`${fits ? 'ok' : 'TOO MUCH OR MISSING'}  ${set.path}: ${files.length}/${set.count} frames, ${size.toFixed(1)} of ${megabytes} MB`);
}
process.exit(ok ? 0 : 1);
