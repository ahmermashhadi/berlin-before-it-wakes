import { people } from '../../src/content/tokyo/people.ts';
import { houses, windows } from '../../src/content/tokyo/windows.ts';
import { add as draw, asOpened, glow, H, random, tag, vertical, W } from './draw.ts';

const add = (file: string, width: number, height: number, body: string, quality?: number) => draw(`tokyo/${file}`, width, height, body, quality);
const pc = (value: number, of: number) => (value / 100) * of;
const rect = (x: number, y: number, w: number, h: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const many = (count: number, one: (i: number) => string) => Array.from({ length: count }, (_, i) => one(i)).join('');
const text = (x: number, y: number, size: number, fill: string, words: string, more = '') => `<text x="${x}" y="${y}" font-family="Hiragino Sans, sans-serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}" ${more}>${words}</text>`;
/** One letter below the other, as signs are written. */
const down = (x: number, y: number, size: number, step: number, fill: string, word: string) => [...word].map((letter, i) => text(x, y + i * step, size, fill, letter, letter === 'ー' ? `transform="rotate(90 ${x} ${y + i * step - size * 0.36})"` : '')).join('');

/** Everyone keeps one color, so readers can recognize them on the platform. */
const coats = { guard: '#26365c', owner: '#7c3a3f', filler: '#3f8f7f', buyer: '#d8d2c4' };
const skin = '#d9a883';
const hair = '#17131b';

/** A standing person, 300 high, feet at 0 0. */
const figure = (x: number, y: number, size: number, coat: string, extra = '', legs = '#1b1a24') =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-32 0 L-28 -112 H28 L32 0 H8 L0 -82 L-8 0Z" fill="${legs}"/><path d="M-48 -95 q-6 -130 48 -130 q54 0 48 130z" fill="${coat}"/><circle cy="-256" r="29" fill="${skin}"/><path d="M-30 -254 a30 32 0 0 1 60 0 q-30 -22 -60 0z" fill="${hair}"/>${extra}</g>`;

/** A vending machine, 370 high, its feet at 0 0. */
const machine = (x: number, y: number, size: number, lit: number, body = '#d8574a') =>
  `<g transform="translate(${x} ${y}) scale(${size})">${rect(-100, -370, 200, 370, body, 'rx="8"')}${rect(-84, -350, 168, 190, lit ? '#fdf8ee' : '#cfd3da', 'rx="5"')}${many(15, (i) => `${rect(-74 + (i % 5) * 31, -338 + Math.floor(i / 5) * 60, 21, 40, ['#d8574a', '#2e6fb0', '#f0c14b', '#3f8f7f', '#8a5a34', '#5b3f8c', '#1d1b26'][(i * 3) % 7]!, 'rx="5"')}${rect(-72 + (i % 5) * 31, -293 + Math.floor(i / 5) * 60, 17, 6, i % 4 ? '#5fb4e0' : '#f2705c')}`)}${rect(-84, -146, 112, 60, '#ffffff', 'opacity=".25"')}${rect(44, -146, 34, 52, '#1d1b26', 'rx="4"')}${rect(-70, -62, 140, 36, '#1d1b26', 'rx="6"')}${rect(-100, -8, 200, 8, '#1d1b26')}</g>`;

const wires = (color: string) =>
  many(9, (i) => `<path d="M${-40 + (i % 3) * 30} ${130 + i * 46} Q${900 + (i % 4) * 150} ${330 + i * 34} 2440 ${90 + ((i * 5) % 9) * 50}" stroke="${color}" stroke-width="${2.5 + (i % 3)}" fill="none"/>`);
const drops = (seed: number, count: number, color: string, opacity: number) => {
  const r = random(seed);
  return many(count, () => {
    const x = r() * W, y = r() * H, long = 26 + r() * 60;
    return `<path d="M${x} ${y} l${-long * 0.12} ${long}" stroke="${color}" stroke-width="${1 + r() * 1.6}" opacity="${opacity * (0.4 + r() * 0.6)}"/>`;
  });
};
/** Broken light on wet ground below something bright. */
const wet = (seed: number, x: number, top: number, bottom: number, spread: number, color: string, count = 26) => {
  const r = random(seed);
  return many(count, () => {
    const t = r(), w = spread * (0.2 + r() * 0.7);
    return rect(x - w / 2 + (r() - 0.5) * spread * 0.4, top + (bottom - top) * t, w, 3 + t * 7, color, `rx="3" opacity="${(0.15 + r() * 0.45) * (1 - t * 0.6)}"`);
  });
};

// 15:20 and 04:50: one lane, three kinds of light
const lights = {
  rain: { sky: [[0, '#8f92a3'], [0.5, '#b9b4bf'], [0.7, '#d3c6c8']], far: '#a19fae', near: '#86849a', walls: ['#8d8494', '#a99ca0', '#7d7f8f', '#a1949c', '#8a8a99', '#97868c'], trim: '#c9c1c9', pane: '#4b4a5c', road: '#7b7989', edge: '#a5a1ae', shine: '#e8e2e8', wire: '#43414f', lit: 0.6, rain: 0.5 },
  night: { sky: [[0, '#0a0713'], [0.5, '#1b1430'], [0.7, '#33214a']], far: '#1c1531', near: '#171127', walls: ['#1b152b', '#221a33', '#181327', '#1f182f', '#1a1429', '#1d162d'], trim: '#332849', pane: '#0a0712', road: '#120e1e', edge: '#2c2340', shine: '#ff9d85', wire: '#08060d', lit: 1, rain: 0.22 },
  dry: { sky: [[0, '#b7cbe0'], [0.45, '#e6e3e6'], [0.7, '#fbe5d2']], far: '#b9bfcf', near: '#a3a8bd', walls: ['#c0b3b6', '#d9c8c0', '#a9adbd', '#d2bfba', '#b9bac6', '#c8b3ae'], trim: '#f4ebe6', pane: '#63677c', road: '#b3aeb6', edge: '#d8d2d6', shine: '#ffffff', wire: '#6a6776', lit: 0.4, rain: 0 },
} satisfies Record<string, { sky: [number, string][]; [key: string]: unknown }>;
const lane = (name: keyof typeof lights) => {
  const c = lights[name];
  const sky = `<defs>${vertical('g', c.sky as [number, string][])}${glow('m', name === 'dry' ? '#fff3dc' : '#ffb7a0')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(8, (i) => `<ellipse cx="${100 + i * 330}" cy="${90 + (i % 3) * 110}" rx="${300 - (i % 2) * 90}" ry="${40 - (i % 3) * 8}" fill="#fff" opacity="${name === 'night' ? 0.03 : 0.22}"/>`)}<circle cx="1290" cy="720" r="620" fill="url(#m)" opacity="${name === 'dry' ? 0.8 : name === 'night' ? 0.3 : 0.12}"/>`;
  const tower = (x: number, w: number, top: number, fill: string, seed: number) => `${rect(x, top, w, H - top, fill)}${many(Math.floor(w / 24) * 12, (i) => ((i * 7 + seed) % 5 < (name === 'night' ? 3 : 1) ? rect(x + 8 + (i % Math.floor(w / 24)) * 24, top + 20 + Math.floor(i / Math.floor(w / 24)) * 34, 13, 18, name === 'night' ? ['#ffd8a0', '#cfe0ff', '#ffb59e'][(i + seed) % 3]! : c.trim, `opacity="${name === 'night' ? 0.75 : 0.35}"`) : ''))}`;
  const far = `${tower(1040, 130, 430, c.far, 1)}${tower(1200, 110, 300, c.far, 2)}${tower(1330, 140, 390, c.far, 3)}${tower(1130, 100, 520, c.near, 4)}${tower(1270, 96, 560, c.near, 0)}${name === 'night' ? '<circle cx="1255" cy="290" r="6" fill="#ff5a4d"/>' : ''}${rect(1000, 860, 500, 490, c.near)}`;
  const fronts = houses
    .map(({ left, width, top, columns, rows }, i) => {
      const x = pc(left, W), y = pc(top, H), w = pc(width, W), wall = c.walls[i]!;
      return `${rect(x, y, w, H - y, wall)}${rect(x - 6, y - 12, w + 12, 18, c.trim)}${rect(x + w * 0.15, y - 62, 60, 50, wall)}${rows.slice(0, -1).map((row) => rect(x + 6, pc(row + 10.4, H), w - 12, 8, c.trim, 'opacity=".55"')).join('')}${many(3, (k) => rect(x + 12, y + 30 + k * 170, w * 0.05, 90, c.trim, 'opacity=".35"'))}${rect(pc(columns[1]!, W) - 26, pc(rows[0]! + 7.6, H), 60, 34, c.trim, 'rx="4"')}<circle cx="${pc(columns[1]!, W) - 2}" cy="${pc(rows[0]! + 7.6, H) + 17}" r="12" fill="${c.pane}" opacity=".5"/>${rect(x + w * 0.1, H * 0.76, w * 0.8, 150, c.pane, 'opacity=".7"')}${many(5, (k) => rect(x + w * (0.12 + k * 0.155), H * 0.76, w * 0.12, 60, i % 2 ? '#2a3164' : '#8d3f3a', `opacity="${name === 'night' ? 0.5 : 0.85}"`))}`;
    })
    .join('');
  const panes = windows
    .map(([l, t, w, h]) => {
      const x = pc(l, W), y = pc(t, H), ww = pc(w, W), hh = pc(h, H);
      return `${rect(x - 6, y - 6, ww + 12, hh + 12, c.trim)}${rect(x, y, ww, hh, c.pane)}${rect(x + ww / 2 - 2, y, 4, hh, c.trim)}`;
    })
    .join('');
  const poles = `${rect(1096, 300, 16, 760, c.wire)}${rect(1050, 340, 110, 10, c.wire)}${rect(1062, 390, 86, 10, c.wire)}${rect(1112, 400, 34, 66, c.wire)}${wires(c.wire)}`;
  const bicycle = `<g transform="translate(1530 1140)" fill="none" stroke="${name === 'night' ? '#05040a' : '#38344a'}" stroke-width="7"><circle r="52"/><circle cx="150" r="52"/><path d="M0 0 L48 -70 H112 L150 0 M48 -70 L78 0 L112 -70 M78 0 H0 M40 -92 h26 M112 -70 l-8 -34 h26"/></g>`;
  const umbrella = `<g transform="translate(1520 1090) rotate(14)"><path d="M0 0 V-150" stroke="#38344a" stroke-width="7"/><path d="M-22 -20 Q0 -190 22 -20z" fill="#f2705c"/><path d="M0 0 q0 22 20 18" stroke="#8a5a34" stroke-width="8" fill="none"/></g>`;
  const ground = `<defs>${glow('l', '#ffb49c')}${vertical('r', [[0, c.edge], [0.18, c.road], [1, c.road]])}</defs><path d="M1010 930 H1470 L2500 1400 H-100z" fill="url(#r)"/>${rect(-100, 1330, 2600, 100, c.road)}<path d="M0 1080 L1010 930 L-100 1400z M2400 1080 L1470 930 L2500 1400z" fill="${c.edge}" opacity=".5"/><path d="M1130 960 L820 1350 M1350 960 L1640 1350" stroke="${c.shine}" stroke-width="9" opacity=".5"/>${name === 'dry' ? '' : wet(3, 1240, 950, 1340, 500, c.shine, 60)}${c.lit === 1 ? '<circle cx="1366" cy="870" r="430" fill="url(#l)" opacity=".75"/>' : ''}${machine(1366, 1070, 0.95, c.lit)}${name === 'dry' ? '' : wet(8, 1366, 1080, 1330, 230, name === 'night' ? '#fff0dc' : '#f0b7ae', 40)}${name === 'dry' ? umbrella : bicycle}${c.rain ? drops(15, 420, name === 'night' ? '#b9a8d6' : '#ffffff', c.rain) : ''}`;
  return [sky, far, fronts + panes + poles, ground];
};
const layers = ['sky', 'far', 'houses', 'street'];
lane('rain').forEach((layer, i) => add(`rain/${layers[i]}`, W, H, layer + (i === 3 ? tag(W, H, 'RAIN') : '')));
lane('dry').forEach((layer, i) => add(`after-the-rain/${layers[i]}`, W, H, layer + (i === 3 ? tag(W, H, 'AFTER THE RAIN') : '')));
draw('front/tokyo-day', W, H, asOpened(lane('rain')));
draw('front/tokyo-night', W, H, asOpened(lane('night')));

// 17:30 the crossing from above: stripes along the edges and across the middle
add('umbrellas/road', W, H, `<defs>${vertical('g', [[0, '#8e8b9c'], [1, '#76738a']])}${glow('l', '#f6e9ee')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(13, (i) => rect(120 + i * 172, 60, 92, H - 120, '#dcd8e2', 'opacity=".72"'))}${rect(0, 0, 70, H, '#b3aebd')}${rect(W - 70, 0, 70, H, '#b3aebd')}${many(6, (i) => `<ellipse cx="${200 + i * 420}" cy="${260 + ((i * 367) % 800)}" rx="${230 + (i % 3) * 70}" ry="${80 + (i % 2) * 40}" fill="url(#l)" opacity=".7"/>`)}${many(260, (i) => `<ellipse cx="${(i * 397) % W}" cy="${(i * 211) % H}" rx="${6 + (i % 4) * 4}" ry="${3 + (i % 4) * 2}" fill="none" stroke="#f4f1f6" stroke-width="1.6" opacity="${0.2 + (i % 4) * 0.1}"/>`)}${tag(W, H, 'UMBRELLAS')}`);

// 18:50 the street of signs. The houses meet the street at 70 %
{
  const ground = 0.7 * H;
  const shops = (day: boolean) => {
    const walls = day ? ['#8b8494', '#a3979f', '#7c7b8c', '#9a8d97', '#86838f', '#a0949a', '#7f7d8d'] : ['#1a142a', '#221a35', '#161124', '#1f1830', '#191428', '#231b36', '#171225'];
    return `<defs>${vertical('g', day ? [[0, '#8a8ea2'], [0.7, '#d9b7b0']] : [[0, '#0b0815'], [0.7, '#3a2350']])}${vertical('w', day ? [[0, '#8d8896'], [1, '#6f6b7e']] : [[0, '#231a37'], [1, '#0d0918']])}${glow('l', '#ffb49c')}${glow('c', '#8fe0cf')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(7, (i) => {
      const x = i * 345 - 10, top = 60 + ((i * 131) % 210) + (i === 3 ? 260 : 0);
      return `${rect(x, top, 340, ground - top, walls[i]!)}${rect(x - 4, top - 14, 348, 18, day ? '#c4bcc6' : '#322745')}${many(15, (k) => rect(x + 34 + (k % 3) * 98, top + 50 + Math.floor(k / 3) * 118, 70, 74, day ? '#565467' : (i * 3 + k * 5) % 7 < 2 ? '#ffcf9a' : '#0b0813', `opacity="${day ? 0.8 : 0.7}"`))}${rect(x + 16, ground - 170, 308, 170, day ? '#4d4a5c' : (i % 2 ? '#ffc79a' : '#dff3ec'), `opacity="${day ? 0.8 : 0.62}"`)}${many(4, (k) => rect(x + 16 + k * 78, ground - 170, 6, 170, walls[i]!))}${rect(x + 8, ground - 196, 324, 30, i % 2 ? '#a2453f' : '#2f6b62', `opacity="${day ? 0.85 : 0.6}"`)}`;
    })}${rect(0, ground, W, H - ground, 'url(#w)')}${rect(0, ground, W, 12, day ? '#c4bcc6' : '#3a2d50')}${day ? wet(5, 1200, ground + 14, H, 2300, '#f3e7ea', 90) : many(7, (i) => wet(20 + i, 160 + i * 345, ground + 14, H, 300, ['#ff9d85', '#8fe0cf', '#ffd98a'][i % 3]!, 34))}${day ? '' : many(4, (i) => `<circle cx="${300 + i * 620}" cy="${ground - 80}" r="420" fill="url(#${i % 2 ? 'c' : 'l'})" opacity=".35"/>`)}${wires(day ? '#4a4757' : '#07050c')}${[[1000, 1.15], [1180, 1], [1900, 1.2], [2120, 1.05]].map(([x, size], i) => figure(x!, ground + 90 + (i % 2) * 60, size!, day ? ['#4b4a63', '#8d5a5a', '#565a70', '#6b5f77'][i]! : '#0c0914', `<path d="M-92 -290 q92 -110 184 0 q-92 -26 -184 0z" fill="${day ? ['#e6e3ec', '#f2705c', '#e6e3ec', '#27305c'][i] : '#2a2140'}"/><path d="M0 -330 V-150" stroke="#2a2636" stroke-width="6"/>`, day ? '#2e2c3c' : '#0c0914')).join('')}${drops(day ? 50 : 51, 360, day ? '#ffffff' : '#c3b2e0', day ? 0.45 : 0.25)}${tag(W, H, 'SIGNS')}`;
  };
  add('signs/day', W, H, shops(true));
  add('signs/night', W, H, shops(false));
  const board = (file: string, w: number, h: number, back: string, edge: string, body: string) => add(`signs/${file}`, w, h, `<rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="16" fill="${back}" stroke="${edge}" stroke-width="10"/>${body}`, 84);
  board('noodles', 240, 720, '#e8473c', '#ffd9b0', down(120, 190, 150, 158, '#fff4dc', 'ラーメン'));
  board('karaoke', 240, 800, '#22184a', '#ff8fd0', down(120, 200, 158, 182, '#ff9fd8', 'カラオケ'));
  add('signs/sake', 300, 400, `<path d="M150 0 v34" stroke="#2a1a10" stroke-width="10"/><ellipse cx="150" cy="206" rx="140" ry="160" fill="#f6dfae"/>${many(7, (i) => `<path d="M${22 + Math.abs(i - 3) * 5} ${84 + i * 41} Q150 ${104 + i * 41} ${278 - Math.abs(i - 3) * 5} ${84 + i * 41}" stroke="#c99a55" stroke-width="4" fill="none"/>`)}<rect x="90" y="28" width="120" height="30" rx="6" fill="#2a1a10"/><rect x="90" y="354" width="120" height="30" rx="6" fill="#2a1a10"/>${text(150, 268, 170, '#a3281f', '酒')}`, 84);
  add('signs/medicine', 360, 360, `<path d="M120 10 H240 V120 H350 V240 H240 V350 H120 V240 H10 V120 H120z" fill="#1fa37a" stroke="#c9ffe8" stroke-width="10"/>${text(180, 236, 150, '#f3fff9', '薬')}`, 84);
  board('coffee', 640, 320, '#4a2a18', '#ffd98a', text(320, 212, 170, '#ffe6b0', '喫茶'));
  board('open', 600, 250, '#fff6df', '#e8473c', text(300, 172, 140, '#c8352b', '営業中'));
}

// 20:10 the bar: five guests from behind, the owner, one free stool
add('six-seats/bar', W, H, `<defs>${vertical('g', [[0, '#5a3018'], [1, '#2a140a']])}${glow('l', '#ffd08a')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(3, (row) => `${rect(340, 210 + row * 150, 1720, 14, '#8a5a34')}${many(30, (i) => { const kind = (i * 5 + row) % 4; return kind ? rect(364 + i * 56, 210 + row * 150 - [0, 96, 78, 112][kind]!, 30, [0, 96, 78, 112][kind]!, ['', '#3f7a5a', '#c98f3c', '#e8dcc6'][kind]!, 'rx="7" opacity=".85"') : `<path d="M${364 + i * 56} ${210 + row * 150 - 42} h30 l-4 42 h-22z" fill="#dfeef0" opacity=".5"/>`; })}`)}${many(3, (i) => `${rect(597 + i * 600, 0, 6, 180, '#1a0d06')}<circle cx="${600 + i * 600}" cy="230" r="420" fill="url(#l)" opacity=".75"/><ellipse cx="${600 + i * 600}" cy="226" rx="62" ry="72" fill="#ffe3ae"/>${many(4, (k) => `<path d="M${542 + i * 600} ${186 + k * 26} q58 14 116 0" stroke="#c98f3c" stroke-width="4" fill="none"/>`)}`)}${figure(1330, 860, 1.75, coats.owner, '<path d="M-31 -266 q31 -26 62 0 l0 12 q-31 -14 -62 0z" fill="#f4ead8"/><path d="M-32 -96 h64 v-70 h-64z" fill="#2a3164"/>')}${rect(150, 780, 2100, 44, '#d19a5c')}${rect(150, 824, 2100, 210, '#7a4826')}${many(14, (i) => rect(150 + i * 150, 824, 4, 210, '#5a3018'))}${many(6, (i) => `<ellipse cx="${360 + i * 330}" cy="776" rx="58" ry="14" fill="#f4ead8"/>${rect(420 + i * 330, 716, 34, 60, '#dfeef0', 'opacity=".7" rx="4"')}`)}${[0, 1, 2, 4, 5].map((i) => figure(330 + i * 345, 1190, 1.62, ['#3a4668', '#5d6a4a', '#8a7a68', '', '#4b3f63', '#6b4a3a'][i]!)).join('')}${many(6, (i) => `<ellipse cx="${330 + i * 345}" cy="1064" rx="92" ry="26" fill="#a2453f"/>${rect(322 + i * 345, 1080, 16, 270, '#c9b8a0')}`)}${tag(W, H, 'SIX SEATS')}`);

// 22:30 the claw machine
{
  const plush = (x: number, y: number, size: number, color: string, turn: number, ears: 'round' | 'long' | 'point') => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${ears === 'round' ? `<circle cx="-46" cy="-50" r="26" fill="${color}"/><circle cx="46" cy="-50" r="26" fill="${color}"/>` : ears === 'long' ? `<ellipse cx="-28" cy="-92" rx="17" ry="52" fill="${color}"/><ellipse cx="28" cy="-92" rx="17" ry="52" fill="${color}"/>` : `<path d="M-68 -30 L-60 -92 L-14 -62z M68 -30 L60 -92 L14 -62z" fill="${color}"/>`}<ellipse rx="76" ry="66" fill="${color}"/><circle cx="-26" cy="-8" r="8" fill="#17131b"/><circle cx="26" cy="-8" r="8" fill="#17131b"/><ellipse cy="14" rx="24" ry="17" fill="#fff" opacity=".55"/><ellipse cy="7" rx="8" ry="6" fill="#17131b"/></g>`;
  const colors = ['#f2a7c3', '#8fd0e0', '#f6d47a', '#b9a0e0', '#9fdcb8', '#f4b08a', '#e8e4ee'];
  const kinds = ['round', 'long', 'point'] as const;
  add('almost/machine', W, H, `<defs>${vertical('g', [[0, '#ff9fd0'], [0.35, '#a45cc0'], [1, '#3a1850']])}${glow('l', '#fff0fa')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(16, (i) => rect(i * 156, 0, 3, 1000, '#fff', 'opacity=".12"'))}${rect(0, 0, W, 54, '#e8e4ee')}${many(18, (i) => `<circle cx="${70 + i * 134}" cy="27" r="16" fill="${i % 2 ? '#fff6c0' : '#ff7fb8'}"/>`)}${rect(0, 92, W, 16, '#d6d0de')}<circle cx="1500" cy="420" r="800" fill="url(#l)" opacity=".5"/>${many(3, (row) => many(16, (i) => plush(60 + i * 160 + (row % 2) * 80, 930 + row * 130 + ((i * 37) % 50), 1.15, colors[(i * 3 + row * 2) % 7]!, ((i * 41 + row * 17) % 70) - 35, kinds[(i + row) % 3]!)))}${tag(W, H, 'ALMOST')}`);
  add('almost/cat', 500, 500, `<g transform="translate(250 268)"><ellipse cx="0" cy="96" rx="104" ry="104" fill="#f6efe6"/><ellipse cx="-98" cy="92" rx="30" ry="52" transform="rotate(24 -98 92)" fill="#f6efe6"/><ellipse cx="98" cy="92" rx="30" ry="52" transform="rotate(-24 98 92)" fill="#f6efe6"/><path d="M-136 -90 L-118 -204 L-32 -146z M136 -90 L118 -204 L32 -146z" fill="#f0a050"/><path d="M-116 -110 L-106 -172 L-58 -138z M116 -110 L106 -172 L58 -138z" fill="#f8c9c0"/><ellipse cy="-52" rx="150" ry="116" fill="#f6efe6"/><path d="M-150 -60 Q-140 -170 -10 -168 Q-30 -90 -92 -72 Q-130 -60 -150 -60z" fill="#f0a050"/><circle cx="-58" cy="-46" r="15" fill="#17131b"/><circle cx="58" cy="-46" r="15" fill="#17131b"/><circle cx="-53" cy="-52" r="5" fill="#fff"/><circle cx="63" cy="-52" r="5" fill="#fff"/><path d="M-11 -20 h22 l-11 13z" fill="#e8736a"/><path d="M0 -8 q-14 20 -30 8 M0 -8 q14 20 30 8" stroke="#17131b" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-96" cy="-16" rx="20" ry="12" fill="#f8b5ad"/><ellipse cx="96" cy="-16" rx="20" ry="12" fill="#f8b5ad"/><path d="M-60 46 Q0 78 60 46 l0 18 Q0 96 -60 64z" fill="#c8352b"/><circle cy="80" r="16" fill="#f6d47a"/></g>`, 86);
}

// 00:30 the platform seen from the train, and the city that passes
add('last-train/platform', W, H, `<defs>${vertical('g', [[0, '#c9d6d6'], [0.55, '#9fb0b4'], [1, '#6a7780']])}${glow('l', '#ffffff')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${rect(0, 0, W, 170, '#3a4350')}${many(6, (i) => `${rect(80 + i * 410, 120, 260, 22, '#ffffff')}<circle cx="${210 + i * 410}" cy="140" r="330" fill="url(#l)" opacity=".45"/>`)}${many(5, (i) => rect(180 + i * 510, 170, 54, 700, '#7f8f96'))}${rect(0, 330, W, 90, '#e9eeee')}${rect(0, 366, W, 18, '#6fb74a')}${rect(880, 336, 440, 78, '#ffffff')}${text(1100, 396, 52, '#1e2a30', 'ひがしまち')}${rect(300, 540, 300, 200, '#46606a')}${rect(316, 556, 268, 168, '#dfe9ea')}${many(4, (i) => rect(760 + i * 84, 760, 72, 14, '#3f6f8f'))}${many(4, (i) => rect(760 + i * 84, 690, 72, 66, '#3f6f8f', 'rx="6"'))}${rect(0, 870, W, 480, '#8c959a')}${rect(0, 1000, W, 46, '#f0c14b')}${many(60, (i) => `<circle cx="${20 + i * 40}" cy="1023" r="9" fill="#d3a32e"/>`)}${figure(1385, 1000, 1.95, coats.guard, '<path d="M-34 -268 q34 -34 68 0 l2 8 h-72z" fill="#1a2746"/><path d="M-38 -262 h76 l-6 8 h-64z" fill="#0c1428"/><path d="M50 -170 q44 -30 50 -110" stroke="#26365c" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="102" cy="-292" r="15" fill="#ffffff"/><circle cx="-50" cy="-92" r="14" fill="#ffffff"/>', '#1a2746')}${tag(W, H, 'LAST TRAIN')}`);
{
  const r = random(30);
  add('last-train/city', W, H, `<defs>${vertical('g', [[0, '#0b0815'], [0.6, '#2b1b40']])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(2, (depth) => many(24, (i) => { const x = i * 100, top = 150 + depth * 190 + r() * 260, w = 88; return `${rect(x, top, w, H - top, depth ? '#120d1e' : '#1f1731')}${many(24, (k) => (r() > 0.55 ? rect(x + 10 + (k % 4) * 19, top + 16 + Math.floor(k / 4) * 36, 11, 17, ['#ffd8a0', '#cfe0ff', '#ff9d85', '#8fe0cf'][Math.floor(r() * 4)]!, `opacity="${depth ? 0.95 : 0.5}"`) : ''))}`; }))}${many(7, (i) => rect(120 + i * 340, 460 + ((i * 97) % 160), 56, 150, ['#ff6f91', '#8fe0cf', '#ffd98a'][i % 3]!, 'rx="8" opacity=".85"'))}`);
}

// 02:10 from the city to one machine. Each picture is a fifth of the one before, around 50 % 45 %
{
  const cx = 0.5 * W, cy = 0.45 * H;
  const r = random(210);
  const spark = (count: number, size: number, clear: number) => many(count, () => { const x = r() * W, y = r() * H; return Math.hypot(x - cx, y - cy) < clear ? '' : `<circle cx="${x}" cy="${y}" r="${size * (0.4 + r())}" fill="${['#ffd8a0', '#ffc08a', '#cfe0ff', '#ffffff'][Math.floor(r() * 4)]}" opacity="${0.25 + r() * 0.65}"/>`; });
  const roads = (color: string, width: number) => many(9, (i) => `<path d="M${cx + Math.cos(i * 0.7) * 120} ${cy + Math.sin(i * 0.7) * 90} Q${cx + Math.cos(i * 0.7 + 0.25) * 700} ${cy + Math.sin(i * 0.7 + 0.25) * 460} ${cx + Math.cos(i * 0.7) * 1700} ${cy + Math.sin(i * 0.7) * 1200}" stroke="${color}" stroke-width="${width}" fill="none"/>`);
  add('one-light/city', W, H, `<rect width="${W}" height="${H}" fill="#07050d"/><path d="M1500 1350 Q1560 1080 1860 1010 T2400 900 V1350z" fill="#030208"/><defs>${glow('l', '#ff9d6a')}</defs><circle cx="${cx}" cy="${cy}" r="900" fill="url(#l)" opacity=".32"/>${roads('#ffb070', 5)}<ellipse cx="${cx}" cy="${cy}" rx="420" ry="300" fill="none" stroke="#b8f0c0" stroke-width="7"/>${spark(2600, 3, 0)}`);
  const block = (x: number, y: number, w: number, h: number, i: number) => `${rect(x, y, w, h, ['#2c2344', '#372c54', '#241c39', '#40335f'][i % 4]!)}${rect(x + 6, y + 6, w * 0.4, h * 0.3, '#000', 'opacity=".25"')}${i % 3 ? '' : `<circle cx="${x + w}" cy="${y + h}" r="7" fill="#ffd8a0"/>`}`;
  add('one-light/block', W, H, `<rect width="${W}" height="${H}" fill="#0c0916"/>${many(17 * 11, (i) => { const c = i % 17, row = Math.floor(i / 17); return block(c * 146 + 8, row * 126 + 8, 90 + ((i * 7) % 5) * 9, 74 + ((i * 11) % 5) * 9, i); })}<path d="M-20 260 Q1200 60 2420 330" stroke="#3a3350" stroke-width="44" fill="none"/><path d="M-20 260 Q1200 60 2420 330" stroke="#8f86a8" stroke-width="5" stroke-dasharray="16 12" fill="none"/><path d="M-20 1160 Q1200 1300 2420 1080" stroke="#3a3350" stroke-width="44" fill="none"/>${many(26, (i) => rect(300 + i * 40, 198 - Math.sin(i / 8) * 26, 32, 16, '#ffe6b0', 'opacity=".8"'))}<defs>${glow('l', '#ffe0c0')}</defs><circle cx="${cx}" cy="${cy}" r="120" fill="url(#l)" opacity=".9"/><circle cx="${cx}" cy="${cy}" r="9" fill="#fff"/>`);
  const roof = (x: number, y: number, w: number, h: number, i: number) => `<g>${rect(x, y, w, h, ['#3a2f56', '#443764', '#30274a'][i % 3]!)}${many(Math.floor(h / 26), (k) => rect(x, y + k * 26, w, 3, '#000', 'opacity=".28"'))}${rect(x + w / 2 - 5, y, 10, h, '#3a2f55')}${rect(x + 20, y + h - 70, 50, 40, '#4a4066')}</g>`;
  add('one-light/lane', W, H, `<rect width="${W}" height="${H}" fill="#0f0b1a"/>${many(6, (i) => roof(-40 + i * 420, -60, 380, 430, i))}${many(6, (i) => roof(-240 + i * 460, 840, 420, 560, i + 1))}${rect(0, 400, W, 400, '#191327')}${rect(0, 396, W, 12, '#3a2f55')}${rect(0, 796, W, 12, '#3a2f55')}<defs>${glow('l', '#ffe6cc')}</defs><circle cx="${cx}" cy="${cy}" r="430" fill="url(#l)"/>${rect(cx - 42, cy - 74, 84, 40, '#d8574a')}${rect(cx - 42, cy - 36, 84, 14, '#fffaf0')}${wet(6, cx, cy - 10, cy + 180, 190, '#ffe9d2', 30)}${many(5, (i) => `<path d="M0 ${430 + i * 70} Q${W / 2} ${520 + i * 60} ${W} ${420 + i * 80}" stroke="#05040a" stroke-width="5" fill="none"/>`)}`);
  add('one-light/machine', W, H, `<defs>${vertical('g', [[0, '#1a1330'], [1, '#0a0713']])}${glow('l', '#fff0dc')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(34, (i) => rect(i * 72, 0, 4, 820, '#241b3b'))}${rect(0, 820, W, 530, '#0d0a16')}<circle cx="${cx}" cy="${cy - 20}" r="760" fill="url(#l)" opacity=".6"/>${machine(cx, 830, 1.18, 1)}${rect(cx + 150, 740, 60, 90, '#3f8f7f', 'rx="6"')}${rect(cx + 158, 752, 44, 20, '#0d0a16', 'rx="8"')}${wet(9, cx, 836, 1240, 330, '#ffeeda', 70)}${tag(W, H, 'ONE LIGHT')}`);
}

// 04:00 rows of tuna, in the dark and in the light
{
  const tuna = (x: number, y: number, size: number, c: { back: string; belly: string; cut: string; bone: string; paint: string }, n: number) => `<g transform="translate(${x} ${y}) scale(${size}) rotate(-8)"><path d="M-190 0 Q-150 -84 0 -88 Q150 -84 196 -34 L196 34 Q150 78 0 78 Q-150 70 -190 0z" fill="${c.back}"/><path d="M-176 14 Q-60 70 60 66 Q150 62 190 30 L188 38 Q150 78 0 78 Q-130 72 -176 14z" fill="${c.belly}"/><path d="M-20 -86 q24 -44 60 -50 q-14 30 -6 48z M20 74 q20 40 54 42 q-16 -24 -10 -44z" fill="${c.back}"/><ellipse cx="196" cy="0" rx="17" ry="36" fill="${c.cut}"/><ellipse cx="196" cy="0" rx="6" ry="13" fill="${c.bone}"/><circle cx="-146" cy="-14" r="10" fill="${c.bone}"/><path d="M-104 -66 q22 60 0 122" stroke="${c.belly}" stroke-width="5" fill="none"/><text x="20" y="18" font-family="Helvetica" font-size="66" font-weight="700" text-anchor="middle" fill="${c.paint}">${n}</text></g>`;
  const hall = (lit: boolean) => `<defs>${vertical('g', lit ? [[0, '#5f7f86'], [1, '#93a9a6']] : [[0, '#0b0f14'], [1, '#10171b']])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(30, (i) => rect(0, i * 46, W, 2, lit ? '#7f989a' : '#0a0e12'))}${many(16, (i) => tuna(210 + (i % 4) * 610 + (Math.floor(i / 4) % 2) * 160, 170 + Math.floor(i / 4) * 300, 1.12, lit ? { back: '#33475a', belly: '#c9d3d6', cut: '#b8303a', bone: '#f3e3d6', paint: '#e8473c' } : { back: '#141c25', belly: '#1c262d', cut: '#24161a', bone: '#1d2226', paint: '#2a1a1c' }, 41 + ((i * 7) % 58)))}${lit ? wet(40, 1200, 0, H, 700, '#e6f0ee', 40) : ''}`;
  add('the-flashlight/dark', W, H, hall(false) + tag(W, H, 'THE FLASHLIGHT'));
  add('the-flashlight/lit', W, H, hall(true));
}

// 04:20 the platform before and after sunrise
const platform = (day: boolean) => `<defs>${vertical('g', day ? [[0, '#a9bfd8'], [0.6, '#fbdcc0']] : [[0, '#0d0a18'], [0.6, '#3a2a55']])}${glow('s', '#fff2d8')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(20, (i) => rect(i * 124, 470 - ((i * 67) % 190), 116, 500, day ? ['#b3b6c8', '#a4a9bf', '#c2bdc8'][i % 3]! : ['#1a1430', '#211a3a', '#161128'][i % 3]!))}${day ? '' : many(60, (i) => rect((i * 173) % W, 400 + ((i * 61) % 260), 10, 14, '#ffd8a0', 'opacity=".6"'))}${day ? '<circle cx="1640" cy="520" r="720" fill="url(#s)"/><circle cx="1640" cy="520" r="60" fill="#fffaf0"/>' : ''}${rect(0, 700, W, 200, day ? '#8a8796' : '#120e1e')}${many(3, (i) => rect(0, 740 + i * 50, W, 6, day ? '#d8d2da' : '#3a3150'))}<g>${rect(1760, 560, 700, 260, day ? '#e6e8ec' : '#0f0b18')}${rect(1760, 690, 700, 26, day ? '#6fb74a' : '#0f0b18')}${day ? many(5, (i) => rect(1800 + i * 130, 590, 90, 80, '#4b5468')) + '<circle cx="1776" cy="770" r="16" fill="#fff8d8"/>' : ''}</g>${rect(0, 880, W, 470, day ? '#c9c2c8' : '#1b1530')}${rect(0, 900, W, 40, day ? '#f0c14b' : '#6b5528')}${rect(0, 0, W, 96, day ? '#6f7488' : '#0a0713')}${many(5, (i) => rect(210 + i * 500, 96, 34, 800, day ? '#8f93a6' : '#0a0713'))}${rect(700, 1010, 1000, 34, day ? '#b87a4c' : '#2c1c22')}${rect(700, 930, 1000, 26, day ? '#b87a4c' : '#2c1c22')}${rect(740, 1044, 20, 130, '#3a3648')}${rect(1640, 1044, 20, 130, '#3a3648')}${tag(W, H, 'FIRST TRAIN')}`;
add('first-train/night', W, H, platform(false));
add('first-train/day', W, H, platform(true));

// The four
const looks: Record<string, { coat: string; back: [string, string]; extra: string }> = {
  guard: { coat: coats.guard, back: ['#4a6a70', '#16222c'], extra: `<path d="M642 486 q158 -120 316 0 l4 -74 q-162 -120 -324 0z" fill="#1a2746"/><path d="M630 488 q170 -60 340 0 l-14 26 q-156 -46 -312 0z" fill="#0c1428"/><path d="M640 442 q160 -60 320 0 l0 14 q-160 -58 -320 0z" fill="#f0c14b"/><path d="M700 830 L800 920 L900 830 L800 860z" fill="#fff"/><path d="M786 870 h28 l14 150 l-28 34 l-28 -34z" fill="#8d2f33"/>` },
  owner: { coat: coats.owner, back: ['#7a4826', '#200f07'], extra: `<path d="M648 500 a152 160 0 0 1 304 0 q-152 -96 -304 0z" fill="#8a8590"/><path d="M644 470 q156 -70 312 0 l0 -44 q-156 -66 -312 0z" fill="#f4ead8"/><path d="M660 960 l30 -90 h220 l30 90 v240 h-280z" fill="#2a3164"/><path d="M738 640 q62 26 124 0" stroke="#7a3f30" stroke-width="7" fill="none"/>` },
  filler: { coat: coats.filler, back: ['#4b3a6a', '#130e20'], extra: `<path d="M644 500 a156 164 0 0 1 312 0 q-60 -80 -150 -76 q-100 0 -162 76z" fill="${hair}"/><path d="M640 470 q160 -120 320 0 l50 22 q-60 10 -90 -6 q-140 -60 -280 0z" fill="#e8473c"/><path d="M560 860 l60 340 M1040 860 l-60 340" stroke="#e9e3c0" stroke-width="22"/>` },
  buyer: { coat: coats.buyer, back: ['#54727a', '#101a20'], extra: `<path d="M648 500 a152 160 0 0 1 304 0 q-152 -96 -304 0z" fill="${hair}"/><path d="M640 474 q160 -130 320 0 l0 -20 q-10 -110 -160 -110 q-150 0 -160 110z" fill="#2f4d78"/>${rect(728, 372, 144, 60, '#f4f1e6', 'rx="6"')}${text(800, 420, 46, '#c8352b', '七八')}<path d="M650 1200 V900 h300 v300z" fill="#3a5a4a"/>` },
};
for (const person of people) {
  const { coat, back, extra } = looks[person.slug]!;
  add(`people/${person.slug}`, 1600, 1200, `<defs>${vertical('g', [[0, back[0]], [1, back[1]]])}${glow('l', '#ffb49c')}</defs><rect width="1600" height="1200" fill="url(#g)"/><circle cx="1080" cy="300" r="640" fill="url(#l)" opacity=".45"/><path d="M400 1200 q0 -400 400 -400 q400 0 400 400z" fill="${coat}"/><rect x="730" y="660" width="140" height="190" rx="60" fill="#bf8d6a"/><ellipse cx="800" cy="540" rx="148" ry="178" fill="${skin}"/><circle cx="742" cy="548" r="11" fill="${hair}"/><circle cx="858" cy="548" r="11" fill="${hair}"/>${extra}${tag(1600, 1200, person.name.toUpperCase())}`);
}
const small = (body: string, top: string, bottom: string) => `<defs>${vertical('g', [[0, top], [1, bottom]])}${glow('l', '#ffb49c')}</defs><rect width="1200" height="900" fill="url(#g)"/>${body}`;
const glove = (x: number, y: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn})" fill="#ffffff">${rect(-70, 0, 140, 190, '#26365c')}${rect(-62, -40, 124, 60, '#ffffff', 'rx="18"')}${many(4, (i) => rect(-60 + i * 31, -170 + Math.abs(i - 1.5) * 12, 27, 150, '#ffffff', 'rx="13"'))}${rect(-92, -90, 30, 90, '#ffffff', 'rx="14"')}</g>`;
const details: Record<string, string[]> = {
  guard: [
    small(`${rect(0, 560, 1200, 40, '#c9d6d6')}${many(12, (i) => rect(40 + i * 102, 600, 14, 300, '#9fb0b4'))}${glove(400, 560, 0)}${glove(760, 560, 0)}`, '#4a6a70', '#1a2832'),
    small(`<circle cx="600" cy="420" r="290" fill="#1e2a30"/><circle cx="600" cy="420" r="262" fill="#f6f7f2"/>${many(12, (i) => `<rect x="592" y="176" width="16" height="${i % 3 ? 30 : 54}" fill="#1e2a30" transform="rotate(${i * 30} 600 420)"/>`)}<path d="M600 420 L672 300 M600 420 V210" stroke="#1e2a30" stroke-width="20" stroke-linecap="round"/><path d="M600 460 L520 610" stroke="#c8352b" stroke-width="7"/>${rect(590, 0, 20, 130, '#1e2a30')}`, '#8fa3a8', '#4a5a63'),
    small(`<path d="M500 300 H700 L1240 900 H-40z" fill="#5a5560"/>${many(12, (i) => rect(480 - i * 40, 330 + i * i * 4.2, 240 + i * 80, 8 + i * 2, '#3f3a45'))}<path d="M560 300 L240 900 M640 300 L960 900" stroke="#d8d2da" stroke-width="12"/><path d="M700 300 L1240 900 V620 L760 280z" fill="#a9a4ae"/>`, '#1b1530', '#3a3150'),
  ],
  owner: [
    small(`${rect(0, 640, 1200, 260, '#7a4826')}${rect(0, 620, 1200, 34, '#d19a5c')}${many(7, (i) => `<path d="M${110 + i * 148} 340 h110 l-14 280 h-82z" fill="#dfeef0" opacity=".55"/><path d="M${128 + i * 148} 360 l8 230" stroke="#fff" stroke-width="9" opacity=".7"/>`)}`, '#5a3018', '#2a140a'),
    small(`${rect(0, 200, 1200, 60, '#d19a5c')}${rect(0, 260, 1200, 280, '#7a4826')}${many(6, (i) => `${i === 4 ? '' : `<ellipse cx="${120 + i * 192}" cy="600" rx="110" ry="40" fill="#ffb49c" opacity=".25"/>`}<ellipse cx="${120 + i * 192}" cy="606" rx="84" ry="28" fill="#a2453f"/>${rect(112 + i * 192, 620, 16, 280, '#c9b8a0')}`)}`, '#3a1e10', '#1c0d06'),
    small(`<circle cx="600" cy="600" r="520" fill="url(#l)"/>${rect(80, 90, 1040, 22, '#4a3420')}${many(6, (i) => `${rect(100 + i * 168, 112, 160, 470 - (i % 2) * 12, '#2a3164')}${rect(110 + i * 168, 112, 24, 460, '#fff', 'opacity=".07"')}`)}<circle cx="604" cy="330" r="105" fill="none" stroke="#ece9f2" stroke-width="26"/>`, '#1c1228', '#5a3018'),
  ],
  filler: [
    small(many(18, (i) => `${rect(60 + (i % 6) * 184, 60 + Math.floor(i / 6) * 280, 128, 230, ['#d8574a', '#2e6fb0', '#f0c14b', '#3f8f7f', '#8a5a34', '#5b3f8c'][(i * 5) % 6]!, 'rx="20"')}${rect(72 + (i % 6) * 184, 80 + Math.floor(i / 6) * 280, 18, 190, '#fff', 'rx="9" opacity=".45"')}`), '#f4f1f6', '#cfd3da'),
    small(`${rect(0, 700, 1200, 200, '#191327')}${rect(180, 250, 720, 440, '#e6e8ec', 'rx="26"')}${rect(230, 300, 300, 340, '#1d1b26')}${many(12, (i) => rect(244 + (i % 4) * 70, 320 + Math.floor(i / 4) * 104, 62, 88, ['#c98f3c', '#a2703a'][i % 2]!))}<path d="M900 400 h110 l70 130 v160 h-180z" fill="#e6e8ec"/><circle cx="330" cy="700" r="66" fill="#1d1b26"/><circle cx="930" cy="700" r="66" fill="#1d1b26"/><circle cx="380" cy="420" r="330" fill="url(#l)" opacity=".5"/>`, '#1a1330', '#2f274d'),
    small(`<circle cx="700" cy="420" r="640" fill="url(#l)"/>${rect(420, 70, 520, 780, '#fdf8ee', 'rx="14"')}${many(30, (i) => rect(450 + (i % 6) * 78, 110 + Math.floor(i / 6) * 128, 56, 104, ['#d8574a', '#2e6fb0', '#f0c14b', '#3f8f7f', '#8a5a34'][(i * 3) % 5]!, 'rx="12"'))}<path d="M420 70 L160 150 V880 L420 850z" fill="#b8443a"/>`, '#130e20', '#2b2440'),
  ],
  buyer: [
    small(`<path d="M640 330 L1300 60 V640z" fill="#fff2cf" opacity=".5"/>${rect(330, 290, 320, 84, '#2b2b36', 'rx="14"')}<path d="M640 270 h70 v124 h-70z" fill="#4a4a58"/>${rect(300, 500, 420, 300, '#f4f1e6', 'transform="rotate(-6 500 650)"')}${many(6, (i) => rect(340, 548 + i * 38, 260 + ((i * 53) % 80), 8, '#5b6a78', 'transform="rotate(-6 500 650)"'))}`, '#28383e', '#0d1418'),
    small(`<path d="M-100 460 Q300 60 1300 200 V760 Q500 860 -100 460z" fill="#33475a"/><path d="M-100 480 Q400 760 1300 700 V790 Q400 880 -100 480z" fill="#c9d3d6"/><text x="640" y="560" font-family="Helvetica" font-size="300" font-weight="700" text-anchor="middle" fill="#e8473c">78</text>`, '#6f8d92', '#93a9a6'),
    small(many(70, (i) => `<path transform="translate(${(i * 173) % 1200} ${340 + ((i * 97) % 540)}) rotate(${i * 47})" d="M-34 -18 L16 -30 L40 12 L-14 30z" fill="#e9f5f7" opacity="${0.35 + (i % 4) * 0.15}"/>`) + wet(77, 600, 60, 880, 1100, '#ffffff', 40), '#4a6268', '#7b9698'),
  ],
};
for (const [slug, bodies] of Object.entries(details)) bodies.forEach((body, i) => add(`people/${slug}-${i + 1}`, 1200, 900, body + tag(1200, 900, `${slug.toUpperCase()} ${i + 1}`)));
