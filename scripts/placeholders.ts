// Draws every placeholder picture. Replace the files in public/media with real footage of the same name.
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname } from 'node:path';
import sharp from 'sharp';
import { bread, chapters } from '../src/content/chapters.ts';
import { people } from '../src/content/people.ts';
import { windows } from '../src/content/windows.ts';

type Job = { file: string; width: number; height: number; body: string; quality?: number };
const jobs: Job[] = [];
const add = (file: string, width: number, height: number, body: string, quality = 72) =>
  jobs.push({ file, width, height, body, quality });

function random(seed: number) {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const tag = (w: number, h: number, text: string) =>
  `<text x="${w - 24}" y="${h - 24}" text-anchor="end" font-family="Helvetica" font-size="${Math.round(w / 90)}" fill="#fff" fill-opacity=".38">PLACEHOLDER ${text}</text>`;
const vertical = (id: string, stops: [number, string][]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const glow = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".9"/><stop offset=".35" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

const W = 2400;
const H = 1350;

// 04:00 empty street
{
  const r = random(4);
  const stars = Array.from({ length: 90 }, () => `<circle cx="${r() * W}" cy="${r() * H * 0.5}" r="${0.6 + r() * 1.5}" fill="#cfdcff" opacity="${0.2 + r() * 0.5}"/>`).join('');
  add('empty/sky', W, H, `<defs>${vertical('g', [[0, '#060a18'], [0.6, '#122247'], [1, '#22365f']])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${stars}`);

  let far = '';
  for (let x = 0; x < W; ) {
    const w = 60 + r() * 150;
    const h = 420 + r() * 170;
    far += `<rect x="${x}" y="${H - h - 260}" width="${w}" height="${h + 260}" fill="#1b2c56"/>`;
    x += w;
  }
  // The television tower
  far += `<path d="M1688 1100 L1696 420 L1704 420 L1712 1100Z" fill="#1b2c56"/><circle cx="1700" cy="430" r="30" fill="#1b2c56"/><rect x="1698" y="210" width="4" height="200" fill="#1b2c56"/><circle cx="1700" cy="210" r="5" fill="#ff5a4a"/>`;
  add('empty/far', W, H, far);

  const fronts = [[0, 26.5, 26, '#0b142b'], [26.5, 24.5, 23, '#0d1832'], [51, 25.5, 28, '#0a1228'], [76.5, 23.5, 24, '#0c162e']] as const;
  let houses = fronts
    .map(([x, w, top, c]) => {
      const X = (x / 100) * W, Y = (top / 100) * H, ww = (w / 100) * W;
      return `<rect x="${X}" y="${Y}" width="${ww - 4}" height="${H - Y}" fill="${c}"/><rect x="${X - 6}" y="${Y - 16}" width="${ww + 8}" height="20" fill="#16233f"/><path d="M${X} ${Y - 14} l70 -80 h${ww - 144} l70 80z" fill="#080f20"/>`;
    })
    .join('');
  houses += windows
    .map(([l, t, w, h]) => {
      const x = (l / 100) * W, y = (t / 100) * H, ww = (w / 100) * W, hh = (h / 100) * H;
      return `<rect x="${x - 7}" y="${y - 7}" width="${ww + 14}" height="${hh + 14}" fill="#18274a"/><rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="#070d1c"/><rect x="${x - 12}" y="${y + hh + 6}" width="${ww + 24}" height="7" fill="#1c2d55"/>`;
    })
    .join('');
  add('empty/houses', W, H, houses);

  const lamp = (x: number) =>
    `<circle cx="${x}" cy="700" r="380" fill="url(#l)"/><rect x="${x - 6}" y="740" width="12" height="520" fill="#04070f"/><path d="M${x - 34} 660 h68 l-14 84 h-40z" fill="#ffd9a0"/><path d="M${x - 42} 660 h84 l-22 -34 h-40z" fill="#04070f"/><rect x="${x - 20}" y="1230" width="40" height="40" fill="#04070f"/>`;
  add('empty/street', W, H, `<defs>${glow('l', '#f0a04b')}${vertical('s', [[0, '#0a1020'], [1, '#04060d']])}</defs><rect y="1190" width="${W}" height="160" fill="url(#s)"/><ellipse cx="560" cy="1270" rx="520" ry="60" fill="#f0a04b" opacity=".16"/><ellipse cx="1980" cy="1270" rx="420" ry="50" fill="#f0a04b" opacity=".12"/>${lamp(560)}${lamp(1980)}`);
}

// 04:20 first train
{
  const pillars = Array.from({ length: 6 }, (_, i) => `<path d="M${i * 480 + 60} 640 h60 v710 h-60z M${i * 480 - 60} 640 q150 0 150 150 h0 q0 -150 150 -150z" fill="#060b18"/>`).join('');
  add('first-train/viaduct', W, H, `<defs>${vertical('g', [[0, '#0b1530'], [1, '#1d3157']])}${glow('l', '#f0a04b')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/><circle cx="1500" cy="900" r="500" fill="url(#l)" opacity=".5"/><rect y="560" width="${W}" height="90" fill="#060b18"/><rect y="520" width="${W}" height="10" fill="#0a1226"/>${Array.from({ length: 40 }, (_, i) => `<rect x="${i * 60}" y="520" width="5" height="44" fill="#0a1226"/>`).join('')}${pillars}${tag(W, H, 'VIADUCT')}`);

  const TW = 4800, TH = 1000;
  let cars = '';
  for (let c = 0; c < 3; c++) {
    const x = c * 1600;
    cars += `<rect x="${x + 6}" y="0" width="1588" height="${TH}" fill="#f2b91d"/><rect x="${x + 6}" y="700" width="1588" height="300" fill="#dca211"/><rect x="${x + 6}" y="690" width="1588" height="12" fill="#2a2110"/><rect x="${x + 6}" y="0" width="1588" height="90" fill="#c9940d"/>`;
    for (const wx of [90, 830, 1330]) {
      cars += `<rect x="${x + wx}" y="190" width="${wx === 830 ? 260 : 190}" height="330" rx="18" fill="#2a2110"/><rect x="${x + wx + 12}" y="202" width="${wx === 830 ? 236 : 166}" height="306" rx="10" fill="#ffe9bd"/>`;
    }
    for (const dx of [340, 1120]) {
      cars += `<rect x="${x + dx}" y="140" width="190" height="860" fill="#e3aa14"/><rect x="${x + dx + 16}" y="190" width="72" height="330" rx="10" fill="#ffe9bd"/><rect x="${x + dx + 102}" y="190" width="72" height="330" rx="10" fill="#ffe9bd"/><rect x="${x + dx + 93}" y="140" width="4" height="860" fill="#2a2110"/>`;
    }
    cars += `<circle cx="${x + 910}" cy="440" r="34" fill="#4a3a22"/><path d="M${x + 850} 508 q60 -70 120 0z" fill="#4a3a22"/><rect x="${x + 1594}" y="0" width="12" height="${TH}" fill="#0c0a06"/>`;
  }
  add('first-train/train', TW, TH, cars + tag(TW, TH, 'TRAIN'));
}

// Flowers, also used for the florist
const palettes: Record<string, string[]> = {
  '01': ['#c8322b', '#e2543f', '#8f1d22'], '02': ['#f0b429', '#f7cf62', '#c98a12'], '03': ['#e8e6dd', '#cfd3cf', '#fff'],
  '04': ['#d9728c', '#eea1b2', '#b24a68'], '05': ['#e5782c', '#f29a4e', '#b9531a'], '06': ['#6d5bb0', '#9484d0', '#493b85'],
  '07': ['#c9d2dd', '#e9d9d3', '#aab6c6'], '08': ['#cf3a2c', '#f0b429', '#e5782c'], '09': ['#3f7a4a', '#64a068', '#28563a'],
};
function flowers(seed: number, w: number, h: number, colors: string[]) {
  const r = random(seed);
  let out = `<rect width="${w}" height="${h}" fill="#0f1a26"/>`;
  for (let i = 0; i < 130; i++) out += `<ellipse cx="${r() * w}" cy="${r() * h}" rx="${50 + r() * 60}" ry="14" transform="rotate(${r() * 180} ${w / 2} ${h / 2})" fill="#1f4032" opacity=".8"/>`;
  for (let i = 0; i < 46; i++) {
    const x = r() * w, y = r() * h, s = 34 + r() * 52, c = colors[Math.floor(r() * colors.length)];
    const n = 7, turn = r() * 50;
    out += Array.from({ length: n }, (_, k) => `<ellipse cx="${x}" cy="${y - s * 0.62}" rx="${s * 0.36}" ry="${s * 0.66}" fill="${c}" stroke="#000" stroke-opacity=".12" transform="rotate(${turn + (360 / n) * k} ${x} ${y})"/>`).join('');
    out += `<circle cx="${x}" cy="${y}" r="${s * 0.22}" fill="#2a1a10" opacity=".75"/>`;
  }
  return out;
}
Object.entries(palettes).forEach(([id, colors], i) => {
  const [w, h] = i % 3 === 1 ? [1200, 900] : [900, 1150];
  add(`market/${id}`, w!, h!, flowers(i + 11, w!, h!, colors) + tag(w!, h!, `MARKET ${id}`));
});

// 05:30 bread
add('bread/facade', W, H, `<defs>${vertical('g', [[0, '#0a1226'], [1, '#060a16']])}${glow('l', '#f0a04b')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${Array.from({ length: 34 }, (_, y) => `<rect y="${y * 40}" width="${W}" height="2" fill="#0f1a35"/>`).join('')}<ellipse cx="1200" cy="675" rx="760" ry="560" fill="url(#l)" opacity=".55"/>${tag(W, H, 'FACADE')}`);

function kneading(t: number, w: number, h: number) {
  const press = Math.sin(t * Math.PI * 6) * 0.5 + 0.5;
  const turn = Math.sin(t * Math.PI * 2) * 7;
  const cx = w / 2, cy = h * 0.6, u = Math.min(w, h) / 900;
  const rx = (250 + press * 70) * u, ry = (135 - press * 38) * u;
  const hand = (side: 1 | -1) => {
    const hx = cx + side * (150 + press * 55) * u, hy = cy - (100 - press * 55) * u;
    const fingers = Array.from({ length: 4 }, (_, i) => `<rect x="${hx - side * (20 + i * 4) * u - 60 * u}" y="${hy + (i * 27 - 46) * u}" width="${120 * u}" height="${25 * u}" rx="${12 * u}" fill="#c98d63" transform="rotate(${side * (24 - i * 9)} ${hx} ${hy})"/>`).join('');
    return `<path d="M${cx + side * w * 0.62} ${h * 0.02} L${hx + side * 62 * u} ${hy - 62 * u} L${hx - side * 10 * u} ${hy + 60 * u} L${cx + side * w * 0.62} ${h * 0.36}Z" fill="#b87b53"/>${fingers}<ellipse cx="${hx}" cy="${hy}" rx="${72 * u}" ry="${62 * u}" fill="#c98d63"/>`;
  };
  const r = random(8);
  const flour = Array.from({ length: 70 }, () => `<circle cx="${r() * w}" cy="${h * 0.62 + r() * h * 0.38}" r="${(1 + r() * 5) * u}" fill="#fff4dc" opacity="${0.15 + r() * 0.4}"/>`).join('');
  return `<defs>${glow('l', '#ffb65c')}${vertical('b', [[0, '#3a1d0c'], [1, '#6b3a18']])}</defs><rect width="${w}" height="${h}" fill="url(#b)"/><ellipse cx="${cx}" cy="${h * 0.12}" rx="${w * 0.7}" ry="${h * 0.75}" fill="url(#l)" opacity=".7"/><rect y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="#8a5526"/>${flour}<g transform="rotate(${turn} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy + ry * 0.75}" rx="${rx * 1.05}" ry="${ry * 0.6}" fill="#3a1d0c" opacity=".5"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#f0d9ae"/><ellipse cx="${cx - rx * 0.2}" cy="${cy - ry * 0.35}" rx="${rx * 0.55}" ry="${ry * 0.35}" fill="#fbeccb"/></g>${hand(-1)}${hand(1)}`;
}
for (const set of [bread.desktop, bread.phone]) {
  for (let i = 0; i < set.count; i++) {
    const name = String(i).padStart(3, '0');
    add(`${set.path.replace('/media/', '')}/${name}`, set.width, set.height, kneading(i / (set.count - 1), set.width, set.height) + tag(set.width, set.height, `BREAD ${name}`), 62);
  }
}

// 06:15 people
const looks = { driver: ['#1d3a66', '#0f2142', '#f2b91d'], florist: ['#2f5a45', '#17332a', '#d9728c'], baker: ['#8a4a1e', '#3f1f0d', '#f4ead6'], sweeper: ['#5a6472', '#252d3a', '#e5782c'] } as const;
for (const p of people) {
  const [a, b, c] = looks[p.slug];
  const pw = 1600, ph = 1200;
  add(`people/${p.slug}`, pw, ph, `<defs>${vertical('g', [[0, a], [1, b]])}${glow('l', '#f0a04b')}</defs><rect width="${pw}" height="${ph}" fill="url(#g)"/><circle cx="1050" cy="330" r="620" fill="url(#l)" opacity=".45"/><path d="M380 1200 q30 -390 420 -400 q390 10 420 400z" fill="${c}"/><rect x="722" y="650" width="156" height="200" rx="60" fill="#a96f4a"/><ellipse cx="800" cy="510" rx="172" ry="216" fill="#c08259"/><path d="M622 500 q-10 -250 178 -250 q188 0 178 250 q-40 -130 -178 -130 q-138 0 -178 130z" fill="#1a1210"/>${tag(pw, ph, p.slug.toUpperCase())}`);
  p.media.forEach((_, i) => {
    const r = random(p.slug.length * 7 + i);
    const body = p.slug === 'florist'
      ? flowers(i + 40, 1200, 900, palettes[`0${i + 3}`]!)
      : `<defs>${vertical('g', [[0, i % 2 ? b : a], [1, i % 2 ? a : b]])}${glow('l', '#f0a04b')}</defs><rect width="1200" height="900" fill="url(#g)"/><circle cx="${300 + r() * 600}" cy="${200 + r() * 300}" r="520" fill="url(#l)" opacity=".6"/><rect x="${r() * 500}" y="560" width="${500 + r() * 300}" height="340" fill="${b}"/><rect x="${200 + r() * 500}" y="380" width="180" height="520" fill="${c}" opacity=".8"/>`;
    add(`people/${p.slug}-${i + 1}`, 1200, 900, body + tag(1200, 900, `${p.slug.toUpperCase()} ${i + 1}`));
  });
}

// 06:50 bridge
function bridge(day: boolean) {
  const dark = day ? '#6e4038' : '#0a1122';
  const water = day ? [[0, '#e9b48f'], [1, '#9fb3c8']] as [number, string][] : [[0, '#14264a'], [1, '#0a1226']] as [number, string][];
  const sky = day ? [[0, '#a9bfd6'], [0.55, '#e8d9cf'], [1, '#f6b98a']] as [number, string][] : [[0, '#0a1430'], [0.7, '#25406f'], [1, '#4b5f86']] as [number, string][];
  const arches = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 270 + 20} 960 v-60 a115 90 0 0 1 230 0 v60z" fill="${day ? '#efc7a4' : '#1b3056'}"/>`).join('');
  const upper = Array.from({ length: 30 }, (_, i) => `<path d="M${i * 80 + 12} 770 v-50 a28 28 0 0 1 56 0 v50z" fill="${day ? '#f3d3b6' : '#223a66'}"/>`).join('');
  const tower = (x: number) => `<rect x="${x}" y="430" width="120" height="370" fill="${dark}"/><path d="M${x - 14} 430 h148 l-74 -190z" fill="${dark}"/><rect x="${x + 44}" y="500" width="32" height="70" rx="16" fill="${day ? '#f6d9bd' : '#f0a04b'}"/>`;
  return `<defs>${vertical('s', sky)}${vertical('w', water)}${glow('l', day ? '#fff1d6' : '#5d7db5')}</defs><rect width="${W}" height="${H}" fill="url(#s)"/><circle cx="1500" cy="${day ? 640 : 900}" r="${day ? 620 : 500}" fill="url(#l)"/>${day ? '<circle cx="1500" cy="640" r="74" fill="#fff6e4"/>' : ''}<rect y="660" width="${W}" height="300" fill="${dark}"/>${upper}${arches}${tower(960)}${tower(1240)}<rect y="955" width="${W}" height="395" fill="url(#w)"/>${Array.from({ length: 26 }, (_, i) => `<rect x="${1500 - 170 + Math.sin(i * 2.3) * 60}" y="${975 + i * 14}" width="${340 - i * 6}" height="4" fill="${day ? '#fff6e4' : '#6d8cc0'}" opacity=".5"/>`).join('')}${tag(W, H, day ? 'DAY' : 'NIGHT')}`;
}
add('sunrise/night', W, H, bridge(false));
add('sunrise/day', W, H, bridge(true));

// 07:00 crowds
for (let n = 0; n < 4; n++) {
  const r = random(70 + n);
  const coats = ['#2a3d5e', '#b4543a', '#e0a63c', '#55708c', '#8c3b45', '#37504a', '#d8d2c6'];
  const crowd = Array.from({ length: 34 }, (_, i) => {
    const s = 0.7 + (i / 34) * 1.1, x = r() * W, y = 560 + i * 16;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 420 q0 -300 70 -300 q70 0 70 300z" fill="${coats[Math.floor(r() * coats.length)]}"/><circle cy="80" r="44" fill="${['#c08259', '#8a5a3c', '#e0b08c'][Math.floor(r() * 3)]}"/></g>`;
  }).join('');
  const back = [['#d9e2ea', '#f3dcc4'], ['#c5d3de', '#efe6da'], ['#e8d8c8', '#cfdbe4'], ['#f0e3cf', '#b9cbd9']][n]!;
  add(`awake/0${n + 1}`, W, H, `<defs>${vertical('g', [[0, back[0]!], [1, back[1]!]])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${crowd}${tag(W, H, `AWAKE 0${n + 1}`)}`);
}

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
await mkdir('public/media/sound', { recursive: true });
await Promise.all(
  chapters.map((chapter, n) => {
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
    return wanted(`public${chapter.sound}`) ? writeFile(`public${chapter.sound}`, wav) : undefined;
  }),
);
console.log(`${jobs.length} placeholders for ${chapters.length} chapters, ${(bytes / 1e6).toFixed(1)} MB`);
