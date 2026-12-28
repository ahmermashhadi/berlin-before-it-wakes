// Fails when the bread frames are incomplete, or when these or the pictures of a day are too heavy.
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

for (const { name, folders, megabytes } of [
  { name: 'Karachi', folders: ['karachi'], megabytes: 6 },
  { name: 'Istanbul', folders: ['istanbul'], megabytes: 6 },
  { name: 'Tokyo', folders: ['tokyo'], megabytes: 6 },
  { name: 'Prague', folders: ['prague'], megabytes: 6 },
  { name: 'Paris', folders: ['paris'], megabytes: 6 },
  { name: 'Berlin after 07:00', folders: ['courtyards', 'the-field', 'spaeti', 'lamps-on'], megabytes: 3 },
]) {
  const files = folders.flatMap((folder) => readdirSync(join('public', 'media', folder), { recursive: true, encoding: 'utf8' }).map((file) => join('public', 'media', folder, file))).filter((file) => /\.(webp|jpe?g|png|avif|mp4|webm)$/.test(file));
  const size = files.reduce((sum, file) => sum + statSync(file).size, 0) / 1e6;
  const fits = files.length > 0 && size <= megabytes;
  ok &&= fits;
  console.log(`${fits ? 'ok' : 'TOO MUCH OR MISSING'}  ${name}: ${files.length} pictures, ${size.toFixed(1)} of ${megabytes} MB`);
}
process.exit(ok ? 0 : 1);
