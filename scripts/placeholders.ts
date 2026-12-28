// Draws every placeholder picture. Replace the files in public/media with real footage of the same name.
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname } from 'node:path';
import sharp from 'sharp';
import { berlin } from '../src/content/berlin/index.ts';
import { istanbul } from '../src/content/istanbul/index.ts';
import { karachi } from '../src/content/karachi/index.ts';
import { paris } from '../src/content/paris/index.ts';
import { prague } from '../src/content/prague/index.ts';
import { tokyo } from '../src/content/tokyo/index.ts';
import './placeholders/berlin.ts';
import './placeholders/istanbul.ts';
import './placeholders/karachi.ts';
import './placeholders/paris.ts';
import './placeholders/prague.ts';
import './placeholders/tokyo.ts';
import { jobs, random } from './placeholders/draw.ts';

const chapters = [berlin, karachi, istanbul, tokyo, prague, paris]
  .flatMap((city) => city.chapters.map((chapter, n) => ({ sound: chapter.sound, n })))
  .filter(({ sound }, i, all) => all.findIndex((other) => other.sound === sound) === i); // Two chapters may share one.

// Without an argument, only missing files are drawn, so real footage is never replaced.
// `npm run placeholders market` redraws every file whose path contains "market".
const only = process.argv[2];
const wanted = (file: string) => (only ? file.includes(only) : !existsSync(file));
jobs.splice(0, jobs.length, ...jobs.filter((job) => wanted(`public/media/${job.file}.webp`)));

let next = 0;
let bytes = 0;
await Promise.all(
  Array.from({ length: Math.max(2, Math.floor(availableParallelism() / 2)) }, async () => {
    for (let job = jobs[next++]; job; job = jobs[next++]) {
      const file = `public/media/${job.file}.webp`;
      await mkdir(dirname(file), { recursive: true });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${job.width}" height="${job.height}">${job.body}</svg>`;
      const { size } = await sharp(Buffer.from(svg)).webp({ quality: job.quality }).toFile(file);
      bytes += size;
    }
  }),
);
// Quiet noise standing in for street ambience: 10 seconds, one channel, 8 kHz.
for (const { sound } of chapters) await mkdir(dirname(`public${sound}`), { recursive: true });
await Promise.all(
  chapters.map(({ sound, n }) => {
    const rate = 8000;
    const length = rate * 10;
    const wav = Buffer.alloc(44 + length * 2);
    wav.write('RIFF', 0);
    wav.writeUInt32LE(36 + length * 2, 4);
    wav.write('WAVEfmt ', 8);
    [[16, 16, 4], [1, 20, 2], [1, 22, 2], [rate, 24, 4], [rate * 2, 28, 4], [2, 32, 2], [16, 34, 2]].forEach(([value, at, size]) => wav.writeUIntLE(value!, at!, size!));
    wav.write('data', 36);
    wav.writeUInt32LE(length * 2, 40);
    const r = random(100 + n);
    const smooth = 0.02 + n * 0.03; // Later chapters sound brighter.
    let level = 0;
    for (let i = 0; i < length; i++) {
      level += (r() * 2 - 1 - level) * smooth;
      const swell = 0.7 + 0.3 * Math.sin((i / length) * Math.PI * 4);
      wav.writeInt16LE(Math.round(level * swell * 2600 * (1 / Math.sqrt(smooth)) * 0.35), 44 + i * 2);
    }
    return wanted(`public${sound}`) ? writeFile(`public${sound}`, wav) : undefined;
  }),
);
console.log(`${jobs.length} placeholders for ${chapters.length} chapters, ${(bytes / 1e6).toFixed(1)} MB`);
