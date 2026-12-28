import { bread } from '../../src/content/berlin/chapters.ts';
import { FLYERS } from '../../src/chapters/the-field/flyers.ts';
import { people } from '../../src/content/berlin/people.ts';
import { windows } from '../../src/content/berlin/windows.ts';
import { add, asOpened, glow, H, random, tag, vertical, W } from './draw.ts';

// 04:00 empty street
{
  const r = random(4);
  const stars = Array.from({ length: 90 }, () => `<circle cx="${r() * W}" cy="${r() * H * 0.5}" r="${0.6 + r() * 1.5}" fill="#cfdcff" opacity="${0.2 + r() * 0.5}"/>`).join('');
  const sky = `<defs>${vertical('g', [[0, '#060a18'], [0.6, '#122247'], [1, '#22365f']])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${stars}`;
  add('empty/sky', W, H, sky);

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
  const street = `<defs>${glow('l', '#f0a04b')}${vertical('s', [[0, '#0a1020'], [1, '#04060d']])}</defs><rect y="1190" width="${W}" height="160" fill="url(#s)"/><ellipse cx="560" cy="1270" rx="520" ry="60" fill="#f0a04b" opacity=".16"/><ellipse cx="1980" cy="1270" rx="420" ry="50" fill="#f0a04b" opacity=".12"/>${lamp(560)}${lamp(1980)}`;
  add('empty/street', W, H, street);

  // 19:20 the same street, before and after its lamps come on
  const lit = windows
    .filter((_, i) => (i * 7) % 5 < 2)
    .map(([l, t, w, h]) => `<rect x="${(l / 100) * W}" y="${(t / 100) * H}" width="${(w / 100) * W}" height="${(h / 100) * H}" fill="#e79a4c"/>`)
    .join('');
  add('lamps-on/night', W, H, sky + far + houses + lit + street + tag(W, H, 'LAMPS ON'));
  const inTheSun: Record<string, string> = {
    '#1b2c56': '#c99a86', '#0b142b': '#a4664c', '#0d1832': '#c08a5a', '#0a1228': '#96584a', '#0c162e': '#b37a5c', '#16233f': '#7d4a3c', '#080f20': '#6b3f38',
    '#18274a': '#e4bd96', '#070d1c': '#5d4348', '#1c2d55': '#7d4a3c', '#ffd9a0': '#d8cfc0', '#04070f': '#3a2a2c', '#0a1020': '#8d6a5c', '#04060d': '#6f5048',
  };
  const sunny = (drawing: string) => Object.entries(inTheSun).reduce((all, [night, day]) => all.replaceAll(`"${night}"`, `"${day}"`), drawing);
  const unlit = sunny(street.replace(/<circle [^>]*url\(#l\)"\/>/g, '').replace(/<ellipse [^>]*\/>/g, ''))
    .replace(vertical('s', [[0, '#0a1020'], [1, '#04060d']]), vertical('s', [[0, '#a98270'], [1, '#7f5f55']]));
  add('front/berlin-night', W, H, asOpened([sky, far, houses, street]));
  add('front/berlin-day', W, H, `<defs>${vertical('d', [[0, '#7fb0d8'], [0.6, '#cfe0ea'], [1, '#e8e6de']])}</defs>${asOpened([`<rect width="${W}" height="${H}" fill="url(#d)"/>`, sunny(far).replaceAll('#c99a86', '#a9bccb'), sunny(houses), unlit])}`);
  add('lamps-on/day', W, H, `<defs>${vertical('d', [[0, '#8fa9c8'], [0.45, '#f1d3b0'], [0.8, '#f3a878']])}${glow('sun', '#fff0cc')}</defs><rect width="${W}" height="${H}" fill="url(#d)"/><circle cx="1500" cy="420" r="620" fill="url(#sun)"/>${sunny(far)}${sunny(houses)}${unlit}${tag(W, H, 'LAMPS ON')}`);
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
const looks: Record<string, string[]> = { driver: ['#1d3a66', '#0f2142', '#f2b91d'], florist: ['#2f5a45', '#17332a', '#d9728c'], baker: ['#8a4a1e', '#3f1f0d', '#f4ead6'], sweeper: ['#5a6472', '#252d3a', '#e5782c'] };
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

// 10:00 courtyards: every gate is a wall with a hole in the middle, 30 by 36 percent of the picture
{
  const w = 1600, h = 900;
  const hole = 'M560 612 V420 Q560 288 800 288 Q1040 288 1040 420 V612Z';
  const yard = (wall: string, dark: string, floor: string, seed: number) => {
    const r = random(seed);
    const panes = [90, 250, 410, 1110, 1270, 1430]
      .flatMap((x) => [70, 270, 470].map((y) => `<rect x="${x - 6}" y="${y - 6}" width="92" height="132" fill="#fff" opacity=".55"/><rect x="${x}" y="${y}" width="80" height="120" fill="${r() < 0.3 ? '#9fb4bd' : '#6f8791'}"/><path d="M${x + 38} ${y} h4 v120 h-4z" fill="#fff" opacity=".7"/>`))
      .join('');
    const top = [580, 760, 940].map((x) => `<rect x="${x}" y="70" width="80" height="120" fill="#7d949d"/><path d="M${x + 38} 70 h4 v120 h-4z" fill="#fff" opacity=".7"/>`).join('');
    const stones = Array.from({ length: 120 }, () => { const y = 640 + r() * 260; return `<ellipse cx="${r() * w}" cy="${y}" rx="${8 + (y - 600) / 14}" ry="${3 + (y - 600) / 40}" fill="${dark}" opacity=".16"/>`; }).join('');
    return `<rect width="${w}" height="612" fill="${wall}"/>${panes}${top}<rect y="612" width="${w}" height="288" fill="${floor}"/>${stones}`;
  };
  const gates = [['#e8c98f', '#8a6430', '#cdbd9f'], ['#cfd6c4', '#5f6f5a', '#c2bfae'], ['#d99c7c', '#7c4630', '#c9b39e']] as const;
  gates.forEach(([wall, dark, floor], i) => {
    const inner = `<defs><mask id="m"><rect width="${w}" height="${h}" fill="#fff"/><path d="${hole}" fill="#000"/></mask></defs>`;
    const bin = i === 1 ? '<rect x="1130" y="560" width="110" height="130" fill="#3f5f7c"/><rect x="1125" y="550" width="120" height="16" fill="#2d4a63"/>' : '';
    const bike = i === 2 ? '<g fill="none" stroke="#2d2a28" stroke-width="7"><circle cx="330" cy="650" r="46"/><circle cx="460" cy="650" r="46"/><path d="M330 650 l45 -70 h60 l-40 70z M435 580 l25 70 M375 580 l-8 -20"/></g>' : '';
    add(`courtyards/gate-${i + 1}`, w, h, `${inner}<g mask="url(#m)">${yard(wall, dark, floor, 60 + i)}${bin}${bike}<path d="${hole.slice(0, -1)}" fill="none" stroke="${dark}" stroke-width="34" opacity=".75"/></g>${tag(w, h, `GATE ${i + 1}`)}`);
  });
  const leaves = (() => { const r = random(66); return Array.from({ length: 90 }, () => `<circle cx="${1010 + r() * 240}" cy="${250 + r() * 230}" r="${10 + r() * 22}" fill="${['#9bbf6a', '#b7d184', '#7fa757'][Math.floor(r() * 3)]}" opacity=".85"/>`).join(''); })();
  add('courtyards/yard', w, h, `${yard('#efe3cd', '#8b7a5c', '#d3c8b2', 69)}<rect x="752" y="262" width="96" height="136" fill="#fff"/><rect x="760" y="270" width="80" height="120" fill="#c4553f"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${764 + i * 13}" y="270" width="4" height="120" fill="#a8422f"/>`).join('')}<rect x="735" y="470" width="130" height="142" fill="#4f6b5a"/><circle cx="845" cy="560" r="6" fill="#e8c98f"/><rect x="1120" y="440" width="20" height="230" fill="#6b5138"/>${leaves}${tag(w, h, 'YARD')}`);
}

// 15:00 the field
{
  const r = random(150);
  const clouds = Array.from({ length: 9 }, () => { const x = r() * W, y = 90 + r() * 460, s = 0.6 + r(); return `<g fill="#fff" opacity=".55"><ellipse cx="${x}" cy="${y}" rx="${190 * s}" ry="${26 * s}"/><ellipse cx="${x - 40 * s}" cy="${y - 20 * s}" rx="${90 * s}" ry="${30 * s}"/></g>`; }).join('');
  const grass = Array.from({ length: 160 }, () => { const y = 850 + r() * 480; return `<rect x="${r() * W}" y="${y}" width="${20 + (y - 820) / 3}" height="${2 + (y - 820) / 90}" fill="${r() < 0.5 ? '#a9b46c' : '#d3cb8d'}" opacity=".6"/>`; }).join('');
  const flyers = FLYERS.map((x, i) => `<g transform="translate(${W * x} 921) scale(.6)"><circle cy="-88" r="15" fill="#6b4a3a"/><path d="M-20 0 q0 -72 20 -72 q20 0 20 72z" fill="${['#c4553f', '#3f6a8a', '#5d5568', '#4f6b5a', '#b24a68'][i]}"/><path d="M0 -50 L${i < 2 ? -22 : 22} -58" stroke="#6b4a3a" stroke-width="7"/></g>`).join('');
  const people = Array.from({ length: 26 }, () => { const y = 850 + r() ** 2 * 190, s = 0.25 + (y - 840) / 260; return `<g transform="translate(${W * (r() < 0.5 ? 0.04 + r() * 0.3 : 0.66 + r() * 0.3)} ${y}) scale(${s})"><circle cy="-88" r="15" fill="#6b4a3a"/><path d="M-20 0 q0 -72 20 -72 q20 0 20 72z" fill="${['#c4553f', '#3f6a8a', '#e0a63c', '#4f6b5a', '#5d5568'][Math.floor(r() * 5)]}"/></g>`; }).join('');
  add('the-field/field', W, H, `<defs>${vertical('g', [[0, '#8fbbdc'], [0.7, '#d9e8ee'], [1, '#f3ecd8']])}</defs><rect width="${W}" height="860" fill="url(#g)"/>${clouds}<path d="M0 838 h420 v-34 h380 v-16 h60 v16 h420 v34 h${W - 1280} v30 H0z" fill="#a9b3b0"/><rect x="1880" y="690" width="16" height="150" fill="#a9b3b0"/><circle cx="1888" cy="676" r="34" fill="#c6cfcd"/><rect y="838" width="${W}" height="512" fill="#c2c27f"/>${grass}<path d="M1130 838 h140 L2050 ${H} H350z" fill="#b9b6ad"/>${[0, 1, 2, 3, 4].map((i) => { const a = 850 + i * i * 27, b = a + 12 + i * 14, half = (y: number) => 2 + (y - 838) * 0.045; return `<path d="M${1200 - half(a)} ${a} H${1200 + half(a)} L${1200 + half(b)} ${b} H${1200 - half(b)}z" fill="#f4f1e6"/>`; }).join('')}${people}${flyers}${tag(W, H, 'FIELD')}`);
  const kites = [['#c4322b', '#f0b429'], ['#2f6f9c', '#f4f1e6'], ['#e5782c', '#5b3a78'], ['#1f7a68', '#f7cf62'], ['#b24a68', '#f4d9c8']] as const;
  kites.forEach(([a, b], i) => {
    const tail = Array.from({ length: 5 }, (_, k) => `<path d="M${300 + Math.sin(k * 1.4) * 26} ${392 + k * 40} l-24 -13 v26z m0 0 l24 -13 v26z" fill="${k % 2 ? a : b}"/>`).join('');
    const body = i % 2
      ? `<path d="M300 90 L520 330 L300 280 L80 330Z" fill="${a}"/><path d="M300 90 L300 280 L80 330Z" fill="${b}"/>`
      : `<path d="M300 60 L470 230 L300 390 L130 230Z" fill="${a}"/><path d="M300 60 L470 230 H300Z M300 390 L130 230 H300Z" fill="${b}"/>`;
    add(`the-field/kite-${i + 1}`, 600, 600, body + tail);
  });
}

// 17:30 späti
{
  const fridges = [14, 40, 66];
  const r = random(173);
  const goods = Array.from({ length: 5 }, (_, row) => Array.from({ length: 60 }, (_, i) => `<rect x="${i * 41 + r() * 8}" y="${150 + row * 200 - 60 - r() * 40}" width="${22 + r() * 12}" height="100" rx="6" fill="${['#3a2417', '#4a2d1a', '#2d2620', '#40211c'][Math.floor(r() * 4)]}"/>`).join('') + `<rect y="${150 + row * 200}" width="${W}" height="12" fill="#2a190f"/>`).join('');
  add('spaeti/shop', W, H, `<defs>${vertical('g', [[0, '#120a06'], [1, '#1d110a']])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${goods}<rect y="1000" width="${W}" height="350" fill="#150c07"/>${fridges.map((x) => `<rect x="${(x / 100) * W - 22}" y="113" width="524" height="920" rx="14" fill="#0a0604"/><rect x="${(x / 100) * W}" y="135" width="480" height="837" fill="#05080a"/>`).join('')}${tag(W, H, 'SHOP')}`);
  const drinks = [['#6b3f14', '#8a5a1e', '#2f6b3a', '#c9962e'], ['#c4322b', '#e5782c', '#f0b429', '#7fb24a'], ['#2f6f9c', '#7fb8cf', '#dfe9ea', '#8f6bb0']];
  drinks.forEach((colors, n) => {
    const rows = Array.from({ length: 5 }, (_, row) => {
      const y = 158 + row * 163;
      return Array.from({ length: 9 }, (_, i) => { const c = colors[(row * 2 + Math.floor(i / 3)) % colors.length], x = 14 + i * 51; return `<path d="M${x} ${y} v-80 q0 -16 12 -24 v-26 h20 v26 q12 8 12 24 v80z" fill="${c}"/><rect x="${x + 6}" y="${y - 58}" width="32" height="30" fill="#fff" opacity=".65"/><rect x="${x + 11}" y="${y - 134}" width="22" height="9" fill="#f4f1e6"/>`; }).join('') + `<rect y="${y}" width="480" height="7" fill="#b9d3d6"/>`;
    }).join('');
    add(`spaeti/shelf-${n + 1}`, 480, 837, `<defs>${vertical('g', [[0, '#f2fdff'], [1, '#bfe2e6']])}</defs><rect width="480" height="837" fill="url(#g)"/>${rows}`);
  });
  add('spaeti/door', 480, 837, `<rect width="480" height="837" fill="#0b1214" fill-opacity=".9"/><path d="M60 0 h90 L20 837 H0 V330z" fill="#9fc4cc" opacity=".1"/><rect x="7" y="7" width="466" height="823" fill="none" stroke="#5a6568" stroke-width="14"/><rect x="432" y="330" width="16" height="190" rx="8" fill="#c3ccce"/>`);
}
