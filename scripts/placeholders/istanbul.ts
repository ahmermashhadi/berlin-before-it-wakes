import { people } from '../../src/content/istanbul/people.ts';
import { houses, windows } from '../../src/content/istanbul/windows.ts';
import { add as draw, asOpened, glow, H, random, tag, vertical, W } from './draw.ts';

const add = (file: string, width: number, height: number, body: string, quality?: number) => draw(`istanbul/${file}`, width, height, body, quality);
const pc = (value: number, of: number) => (value / 100) * of;
const rect = (x: number, y: number, w: number, h: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const many = (count: number, one: (i: number) => string) => Array.from({ length: count }, (_, i) => one(i)).join('');

/** Everyone keeps one color, so readers can recognize them on the first boat. */
const shirts = { deckhand: '#2c5d7c', angler: '#7a8a3c', 'soup-cook': '#e9e4d8', 'simit-seller': '#b4472f' };
const skin = '#b98260';
const hair = '#1d1614';

/** A standing person seen from behind or in front, 300 high, feet at 0 0. */
const figure = (x: number, y: number, size: number, shirt: string, extra = '', face = skin) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-34 0 L-30 -110 H30 L34 0 H8 L0 -80 L-8 0Z" fill="#1c2529"/><path d="M-50 -95 q-6 -130 50 -130 q56 0 50 130z" fill="${shirt}"/><circle cy="-256" r="30" fill="${face}"/><path d="M-31 -258 a31 31 0 0 1 62 0 q-31 -18 -62 0z" fill="${hair}"/>${extra}</g>`;

/** Short strokes of light on water, wider towards the reader. */
const glitter = (seed: number, x: number, top: number, bottom: number, spread: number, color: string, count = 60) => {
  const r = random(seed);
  return many(count, () => {
    const t = r();
    const w = 14 + t * 90 * r();
    return rect(x + (r() - 0.5) * spread * (0.25 + t) - w / 2, top + (bottom - top) * t, w, 3 + t * 6, color, `rx="3" opacity="${0.25 + r() * 0.6}"`);
  });
};

/** A mosque of the old town: domes on a square base, with thin towers. The base stands at 0 0. */
const mosque = (x: number, y: number, size: number, fill: string, towers: number[]) =>
  `<g transform="translate(${x} ${y}) scale(${size})" fill="${fill}"><path d="M-150 0 V-80 H150 V0z M-92 -78 a92 84 0 0 1 184 0z M-146 -78 a44 40 0 0 1 88 0z M58 -78 a44 40 0 0 1 88 0z"/><rect x="-3" y="-190" width="6" height="34"/>${towers.map((at) => `<path d="M${at - 7} 0 V-230 h14 V0z M${at - 12} -170 h24 v9 h-24z M${at - 7} -230 L${at} -290 L${at + 7} -230z"/>`).join('')}</g>`;

// 17:50 and 07:40: one street, three kinds of light
type Light = { sky: [number, string][]; sun: string; far: string; near: string; water: string; walls: string[]; trim: string; pane: string; steps: string; edge: string; glitter: string; lamp: boolean; cat: number };
const lights: Record<'dusk' | 'night' | 'morning', Light> = {
  dusk: { sky: [[0, '#8fa9b8'], [0.35, '#d9b9a0'], [0.55, '#f0b487']], sun: '#ffd9a0', far: '#7f8b98', near: '#66727f', water: '#b59a90', walls: ['#a9776a', '#c2a184', '#8f8a86', '#b88d72', '#9a7a76'], trim: '#e3d3c0', pane: '#4c4a55', steps: '#8d7f7a', edge: '#b9a89c', glitter: '#ffe3b8', lamp: false, cat: 900 },
  night: { sky: [[0, '#050e13'], [0.4, '#0d2731'], [0.6, '#1c4550']], sun: '#cfe0dc', far: '#0e2a33', near: '#0b2129', water: '#123440', walls: ['#10252c', '#142d34', '#0d2026', '#12282f', '#0f2228'], trim: '#1d3d46', pane: '#050d11', steps: '#0b1c22', edge: '#17343c', glitter: '#f2a65a', lamp: true, cat: 900 },
  morning: { sky: [[0, '#b9cbd3'], [0.4, '#dfe4e2'], [0.6, '#f6ead6']], sun: '#fff6e0', far: '#a9b8c0', near: '#8fa1ab', water: '#c9d6da', walls: ['#d09a86', '#e6c9a6', '#b7b3ad', '#dfb291', '#c39f97'], trim: '#f7eee0', pane: '#5f6b75', steps: '#b3a8a0', edge: '#dcd2c6', glitter: '#ffffff', lamp: false, cat: 1500 },
};
const street = (name: keyof typeof lights) => {
  const c = lights[name];
  const r = random(1750);
  const sky = `<defs>${vertical('g', c.sky)}${glow('m', c.sun)}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${name === 'night' ? many(60, () => `<circle cx="${r() * W}" cy="${r() * 480}" r="${0.7 + r() * 1.4}" fill="#e8f0ea" opacity="${0.2 + r() * 0.5}"/>`) : many(7, (i) => `<ellipse cx="${200 + i * 360}" cy="${120 + (i % 3) * 90}" rx="${240 + (i % 2) * 120}" ry="${16 + (i % 3) * 6}" fill="${c.sun}" opacity=".35"/>`)}<circle cx="1490" cy="640" r="620" fill="url(#m)" opacity="${name === 'night' ? 0.12 : 0.6}"/>`;
  const far = `${`<path d="M0 760 Q300 640 700 700 T1300 690 Q1420 640 1560 676 T2000 690 Q2200 640 2400 700 V800 H0z" fill="${c.far}"/>`}${mosque(1400, 700, 0.42, c.near, [-150, 150])}${many(26, (i) => rect(1290 + i * 17, 706 + ((i * 7) % 5) * 5, 15, 60, c.near))}${rect(0, 750, W, H - 750, c.water)}${glitter(17, 1490, 762, 1100, 330, c.glitter, 70)}<g transform="translate(1530 850)"><path d="M-74 0 H78 L64 26 H-60z" fill="${c.pane}"/>${rect(-56, -20, 112, 20, c.trim)}${rect(-38, -36, 70, 16, c.trim)}${rect(2, -62, 15, 28, '#c98f3c')}</g>${name === 'night' ? many(24, (i) => `<circle cx="${1296 + i * 17}" cy="${724 + ((i * 11) % 4) * 9}" r="3" fill="#f7c481"/>`) : ''}`;
  const fronts = houses
    .map(({ left, width, top, columns, rows }, i) => {
      const x = pc(left, W), y = pc(top, H), w = pc(width, W), wall = c.walls[i]!;
      const bay = pc(columns[1] ?? columns[0]!, W) - 26;
      return `${rect(x, y, w, H - y, wall)}${rect(x - 8, y - 16, w + 16, 22, c.trim)}${rect(x + w * 0.2, y - 66, 34, 52, wall)}${rect(x + w * 0.62, y - 48, 28, 34, wall)}<path d="M${x + w * 0.66} ${y - 48} v-60 m-26 8 h52 m-44 14 h36" stroke="${c.trim}" stroke-width="5" fill="none"/>${rect(bay, pc(rows[0]! - 3, H), 114, pc(rows.at(-1)! - rows[0]! + 14, H), c.trim, 'opacity=".38"')}${rect(bay - 8, pc(rows.at(-1)! + 11, H), 130, 16, c.trim)}${rows.map((row) => rect(x, pc(row + 9.6, H), w, 6, c.trim, 'opacity=".5"')).join('')}`;
    })
    .join('');
  const panes = windows
    .map(([l, t, w, h]) => {
      const x = pc(l, W), y = pc(t, H), ww = pc(w, W), hh = pc(h, H);
      return `${rect(x - 7, y - 7, ww + 14, hh + 14, c.trim)}${rect(x, y, ww, hh, c.pane)}${rect(x + ww / 2 - 2, y, 4, hh, c.trim)}${rect(x, y + hh * 0.36, ww, 4, c.trim)}`;
    })
    .join('');
  const washing = `<path d="M${pc(36, W)} 700 Q${pc(30, W)} 760 ${pc(18, W)} 640" stroke="${c.trim}" stroke-width="4" fill="none"/>${[0.2, 0.36, 0.52, 0.68].map((t, i) => rect(pc(36 - 18 * t, W) - 26, 706 + 22 * Math.sin(t * 3) - t * 22, 52, 74 + (i % 2) * 20, [c.walls[1]!, c.trim, c.walls[3]!, c.near][i]!)).join('')}`;
  const steps = `<defs>${glow('l', '#f2a65a')}</defs>${many(9, (i) => { const y = 1030 + i * 38, side = 1270 - i * 150, end = 1700 + i * 90; return `<path d="M${side} ${y} H${end} L${end + 90} ${y + 38} H${side - 150}z" fill="${c.steps}"/>${rect(side, y, end - side, 7, c.edge)}`; })}${rect(1756, 560, 14, 620, c.pane)}<path d="M1763 566 q-4 -56 -74 -50" stroke="${c.pane}" stroke-width="10" fill="none"/><path d="M1664 512 h48 l14 54 h-76z" fill="${c.lamp ? '#ffe2b0' : c.trim}"/>${c.lamp ? '<circle cx="1688" cy="560" r="380" fill="url(#l)" opacity=".8"/><ellipse cx="1660" cy="1190" rx="380" ry="50" fill="#f2a65a" opacity=".2"/>' : ''}<g transform="translate(${c.cat} 1246)" fill="${c.pane}"><path d="M0 0 q-6 -58 30 -76 q-4 -34 8 -46 l12 14 h16 l12 -14 q12 20 4 48 q30 26 22 74z"/><path d="M100 -4 q50 0 44 -44" stroke="${c.pane}" stroke-width="11" fill="none" stroke-linecap="round"/></g>`;
  return [sky, far, fronts + washing + panes, steps];
};
const layers = ['sky', 'far', 'houses', 'street'];
street('dusk').forEach((layer, i) => add(`last-light/${layers[i]}`, W, H, layer + (i === 3 ? tag(W, H, 'LAST LIGHT') : '')));
street('morning').forEach((layer, i) => add(`same-street/${layers[i]}`, W, H, layer + (i === 3 ? tag(W, H, 'THE SAME STREET') : '')));
draw('front/istanbul-day', W, H, asOpened(street('dusk')));
draw('front/istanbul-night', W, H, asOpened(street('night')));

// 18:20 the crossing. The horizon is at 46 % of the height; the shores stand on it.
{
  const horizon = 0.46 * H;
  const open = (day: boolean) =>
    `<defs>${vertical('g', day ? [[0, '#7f9fb2'], [0.55, '#e6b797'], [1, '#f7b77c']] : [[0, '#040c11'], [0.6, '#0c2731'], [1, '#1d4650']])}${vertical('w', day ? [[0, '#d9a184'], [1, '#6f7f8a']] : [[0, '#143a45'], [1, '#04101a']])}${glow('s', day ? '#ffe2ad' : '#8fb7b8')}</defs>${rect(0, 0, W, horizon, 'url(#g)')}${day ? many(8, (i) => `<ellipse cx="${150 + i * 320}" cy="${130 + (i % 3) * 120}" rx="${260 - (i % 2) * 90}" ry="${12 + (i % 3) * 5}" fill="#fbdcb8" opacity=".5"/>`) : many(80, (i) => `<circle cx="${(i * 613) % W}" cy="${(i * 97) % 520}" r="${0.8 + (i % 3) * 0.6}" fill="#e8f0ea" opacity="${0.2 + (i % 5) * 0.1}"/>`)}<circle cx="1200" cy="${horizon}" r="620" fill="url(#s)" opacity="${day ? 0.9 : 0.25}"/>${day ? `<circle cx="1200" cy="${horizon - 34}" r="62" fill="#fff0cf"/>` : ''}${rect(0, horizon, W, H - horizon, 'url(#w)')}${glitter(18, 1200, horizon + 8, H - 60, 700, day ? '#ffe9c4' : '#8fb7b8', 130)}${tag(W, H, day ? 'THE CROSSING' : '')}`;
  add('the-crossing/evening', W, H, open(true));
  add('the-crossing/night', W, H, open(false));

  const w = 1600, h = 440;
  const hill = (seed: number, top: number, fill: string, step: number) => {
    const r = random(seed);
    return many(Math.ceil(w / step), (i) => { const t = (i * step) / w, tall = (top * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.7) * (0.75 + r() * 0.35); return rect(i * step, h - tall, step + 1, tall, fill); });
  };
  const europe = `${hill(3, 170, '#5d6672', 34)}${mosque(520, h - 110, 0.85, '#4b5561', [-170, -120, 120, 170])}${mosque(1010, h - 96, 0.6, '#4b5561', [-170, 170])}<path d="M1258 ${h} V${h - 230} h64 V${h}z M1250 ${h - 232} h80 v16 h-80z M1258 ${h - 232} L1290 ${h - 330} L1322 ${h - 232}z" fill="#434d59"/>${hill(4, 84, '#3c4652', 26)}`;
  add('the-crossing/europe', w, h, europe);
  const crane = (x: number, size: number, fill: string) => `<path transform="translate(${x} ${h}) scale(${size})" d="M-30 0 V-200 M30 0 V-200 M-30 -100 H30 M-120 -200 H190 M0 -200 V-262 L190 -200 M0 -262 L-120 -200" stroke="${fill}" stroke-width="11" fill="none"/>`;
  const station = (fill: string) => `<path d="M560 ${h} V${h - 120} H860 V${h}z M556 ${h - 118} L590 ${h - 176} H830 L864 ${h - 118}z M548 ${h} V${h - 150} h46 V${h}z M826 ${h} V${h - 150} h46 V${h}z M544 ${h - 150} L571 ${h - 226} L598 ${h - 150}z M822 ${h - 150} L849 ${h - 226} L876 ${h - 150}z" fill="${fill}"/>`;
  const asia = (back: string, front: string) => `${hill(7, 150, back, 40)}<path d="M1000 ${h - 120} h14 v-190 l-7 -60 l-7 60z M990 ${h - 260} h34 v18 h-34z" fill="${back}"/>${station(front)}${crane(1130, 0.8, front)}${crane(1330, 0.7, front)}${hill(8, 66, front, 24)}`;
  add('the-crossing/asia', w, h, asia('#7b7f88', '#565e6a'));
  const r = random(9);
  const lamps = many(190, () => { const x = 90 + r() * (w - 180), y = h - 8 - r() * 96 * Math.sin((Math.PI * x) / w); return rect(x, y, 5, 7, r() > 0.25 ? '#ffd08a' : '#ffefcf', `opacity="${0.55 + r() * 0.45}"`); });
  add('the-crossing/asia-lit', w, h, `<defs>${glow('l', '#f2a65a')}</defs>${asia('#0d2730', '#081a21')}<ellipse cx="800" cy="${h}" rx="760" ry="170" fill="url(#l)" opacity=".4"/>${lamps}${many(10, (i) => rect(608 + i * 22, h - 96, 10, 26, '#ffd99c'))}<circle cx="1007" cy="${h - 372}" r="5" fill="#ff6b57"/>`);
  add('the-crossing/rail', W, H, `${many(3, (i) => rect(0, 900 + i * 110, W, i ? 14 : 26, i ? '#c9cfcb' : '#7a4a2c', i ? '' : 'rx="6"'))}${many(9, (i) => rect(60 + i * 285, 900, 18, 450, '#dfe3dd'))}${rect(0, 1240, W, 110, '#22343a')}<g transform="translate(1930 1240)" fill="none" stroke="#d8c39a" stroke-width="17">${many(4, (i) => `<ellipse cy="${-10 - i * 19}" rx="${150 - i * 12}" ry="${30 - i * 2}"/>`)}</g><g transform="translate(390 1010)"><circle r="78" fill="none" stroke="#e9e6dc" stroke-width="32"/><path d="M-78 0 h-1 M0 -78 v-1 M78 0 h1 M0 78 v1" stroke="#c4502f" stroke-width="36" stroke-linecap="square"/></g>`);
}

// 19:45 the lines: three pictures, one below the other
{
  const cap = '<path d="M-33 -262 q33 -26 66 0 l14 6 h-80z" fill="#22343a"/>';
  const coats = ['#2a4149', '#3a3f35', shirts.angler, '#45312f', '#27363f', '#4a4436', '#31424a'];
  add('the-lines/railing', W, H, `<defs>${vertical('g', [[0, '#050e13'], [0.5, '#0e2a34'], [1, '#1b434d']])}${glow('l', '#f2a65a')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${mosque(420, 830, 1.15, '#0b2028', [-190, -130, 130, 190])}${mosque(1980, 840, 0.8, '#0b2028', [-170, 170])}${many(60, (i) => rect(i * 41, 800 - ((i * 29) % 60), 40, 220, '#0a1c23'))}${many(70, (i) => rect((i * 173) % W, 790 + ((i * 31) % 130), 6, 8, '#f7c481', 'opacity=".7"'))}${many(4, (i) => `<circle cx="${300 + i * 600}" cy="300" r="330" fill="url(#l)" opacity=".6"/>${rect(294 + i * 600, 300, 12, 800, '#04090c')}<path d="M${276 + i * 600} 270 h48 l10 36 h-68z" fill="#ffe2b0"/>`)}${many(7, (i) => figure(210 + i * 330, 1130, 1.55 + (i % 3) * 0.09, coats[i]!, i % 2 ? cap : ''))}${many(7, (i) => `<path d="M${240 + i * 330} 830 L${390 + i * 330} 420" stroke="#c9b48a" stroke-width="6"/>`)}${rect(0, 960, W, 20, '#54707a')}${rect(0, 1080, W, 12, '#3d5660')}${many(40, (i) => rect(i * 62, 960, 8, 250, '#3d5660'))}${rect(0, 1190, W, 160, '#0a171c')}${tag(W, H, 'THE LINES')}`);
  add('the-lines/deck', W, H, `<defs>${glow('l', '#ffb765')}${vertical('w', [[0, '#1a4650'], [1, '#0d2c33']])}</defs>${rect(0, 0, W, H, '#0a171c')}${rect(0, 150, W, 640, '#2a1a10')}${many(8, (i) => `<circle cx="${150 + i * 300}" cy="330" r="280" fill="url(#l)" opacity=".7"/><path d="M${132 + i * 300} 290 h36 l12 34 h-60z" fill="#ffe7bd"/>`)}${many(9, (i) => rect(i * 300 - 14, 130, 28, 690, '#101d22'))}${many(8, (i) => `${figure(90 + i * 300, 790, 0.95, ['#74382c', '#2f5866', '#c8b48c', '#4d5b39'][i % 4]!)}${figure(222 + i * 300, 790, 0.95, ['#c8b48c', '#5d3f63', '#8a5a34', '#2f5866'][i % 4]!)}${rect(104 + i * 300, 640, 104, 12, '#f4ead7')}${rect(150 + i * 300, 650, 12, 140, '#c9b99c')}`)}${rect(0, 780, W, 46, '#13242a')}${rect(0, 826, W, H - 826, 'url(#w)')}${many(8, (i) => glitter(50 + i, 150 + i * 300, 840, 1330, 150, '#ffbf73', 26))}`);
  add('the-lines/water', W, H, `<defs>${vertical('g', [[0, '#1d5a55'], [0.35, '#0f3c3b'], [1, '#04181a']])}${glow('l', '#e8c88a')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(8, (i) => `<path d="M${120 + i * 300} 0 h60 l${90 - i * 6} 900 h-${240 - i * 8}z" fill="#e8c88a" opacity=".07"/><ellipse cx="${150 + i * 300}" cy="10" rx="170" ry="60" fill="url(#l)" opacity=".7"/>`)}${many(90, (i) => `<circle cx="${(i * 397) % W}" cy="${(i * 211) % H}" r="${1.5 + (i % 4)}" fill="#bfe0cf" opacity="${0.08 + (i % 4) * 0.05}"/>`)}${many(14, (i) => `<g transform="translate(${1500 + ((i * 97) % 700)} ${420 + ((i * 61) % 260)}) scale(.5)" fill="#3f8078" opacity=".6"><path d="M-60 0 q50 -34 110 0 l34 -22 v44 l-34 -22 q-60 34 -110 0z"/></g>`)}`);
  add('the-lines/fish', 480, 200, `<path d="M20 100 Q150 10 330 86 L450 30 Q420 100 450 170 L330 114 Q150 190 20 100z" fill="#a9c9c4"/><path d="M60 92 Q180 40 330 90 Q180 74 60 92z" fill="#e6f1ea"/><path d="M190 48 q50 -30 90 14z M190 152 q40 26 70 -10z" fill="#7fa8a4"/><circle cx="72" cy="94" r="9" fill="#0c2a2b"/><path d="M118 66 q18 34 0 68" stroke="#7fa8a4" stroke-width="5" fill="none"/>`);
}

// Simple pictures for chapters whose scenes are still to come
const simple = (file: string, name: string, top: string, bottom: string, body: string, warm = 0.6) =>
  add(file, W, H, `<defs>${vertical('g', [[0, top], [1, bottom]])}${glow('l', '#f2a65a')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/><circle cx="1300" cy="360" r="900" fill="url(#l)" opacity="${warm}"/>${body}${tag(W, H, name)}`);
simple('rings/oven', 'RINGS', '#2c1409', '#0f0603', `${many(120, (i) => rect((i % 15) * 164 - (Math.floor(i / 15) % 2) * 82, Math.floor(i / 15) * 172, 154, 160, ['#4a2415', '#552b19', '#41200f'][i % 3]!))}<path d="M620 1050 V640 Q1200 180 1780 640 V1050z" fill="#120502"/><path d="M700 1050 V680 Q1200 290 1700 680 V1050z" fill="#ff8a34"/><path d="M820 1050 V760 Q1200 460 1580 760 V1050z" fill="#ffc46a"/>`, 0.8);
add('rings/tray', 700, 170, '<ellipse cx="350" cy="96" rx="345" ry="70" fill="#4a2b16"/><ellipse cx="350" cy="80" rx="345" ry="70" fill="#a06a3a"/><ellipse cx="350" cy="76" rx="318" ry="58" fill="#8a5830"/>');
{
  const r = random(520);
  const seeds = many(150, () => { const a = r() * Math.PI * 2, d = 0.78 + r() * 0.34; return `<ellipse cx="${250 + Math.cos(a) * 200 * d}" cy="${96 + Math.sin(a) * 66 * d}" rx="6" ry="3.4" transform="rotate(${Math.round(r() * 180)} ${250 + Math.cos(a) * 200 * d} ${96 + Math.sin(a) * 66 * d})" fill="#f6e3b4"/>`; });
  add('rings/ring', 500, 210, `<ellipse cx="250" cy="112" rx="198" ry="66" fill="none" stroke="#7a3f17" stroke-width="58"/><ellipse cx="250" cy="100" rx="198" ry="66" fill="none" stroke="#b5682c" stroke-width="54"/><ellipse cx="250" cy="93" rx="200" ry="66" fill="none" stroke="#d58e47" stroke-width="26"/>${many(14, (i) => { const a = i * 0.449; return `<path d="M${250 + Math.cos(a) * 172} ${98 + Math.sin(a) * 48} L${250 + Math.cos(a + 0.2) * 222} ${98 + Math.sin(a + 0.2) * 82}" stroke="#93501f" stroke-width="6" stroke-linecap="round" opacity=".8"/>`; })}${seeds}`, 80);
}
const deck = (day: boolean) => `<defs>${vertical('g', day ? [[0, '#a9bfca'], [0.5, '#f3dcc0']] : [[0, '#07161d'], [0.5, '#2a5560']])}${glow('s', '#fff0cf')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${day ? `<circle cx="1500" cy="600" r="700" fill="url(#s)"/><circle cx="1500" cy="575" r="60" fill="#fffaf0"/>` : ''}<path d="M0 640 Q500 540 1000 610 T2400 590 V700 H0z" fill="${day ? '#8d9ba4' : '#0c252d'}"/>${rect(0, 660, W, 690, day ? '#b7c7cc' : '#0f2e38')}${day ? glitter(91, 1500, 670, 1000, 420, '#ffffff', 80) : ''}${rect(0, 860, W, 24, day ? '#a0653d' : '#3a2519')}${many(9, (i) => rect(60 + i * 285, 860, 18, 300, day ? '#f1f3ee' : '#37505a'))}${rect(0, 1090, W, 260, day ? '#7c8f95' : '#0a1c22')}${many(3, (i) => `${rect(200 + i * 760, 1010, 560, 34, day ? '#b87a4c' : '#2c1c12')}${rect(230 + i * 760, 1044, 20, 90, '#1c2a2f')}${rect(700 + i * 760, 1044, 20, 90, '#1c2a2f')}`)}${tag(W, H, 'FIRST BOAT')}`;
add('first-boat/night', W, H, deck(false));
add('first-boat/day', W, H, deck(true));

// 21:15 the table: dark wood, and eleven plates seen from above
add('the-table/wood', W, H, `<defs>${vertical('g', [[0, '#3b2115'], [1, '#1c0f09']])}${glow('l', '#f2a65a')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(8, (i) => rect(0, i * 170, W, 4, '#150a06'))}${many(60, (i) => `<path d="M${(i * 397) % W} ${20 + ((i * 113) % H)} q160 ${(i % 5) * 4 - 8} ${260 + (i % 4) * 90} 0" stroke="#4a2b1b" stroke-width="3" fill="none" opacity=".6"/>`)}<circle cx="1300" cy="420" r="1050" fill="url(#l)" opacity=".5"/>${tag(W, H, 'THE TABLE')}`);
{
  const r = random(2115);
  const spots = (count: number, reach: number, one: (x: number, y: number, i: number) => string) =>
    many(count, (i) => { const a = i * 2.4, d = reach * Math.sqrt((i + 0.4) / count); return one(200 + Math.cos(a) * d, 200 + Math.sin(a) * d, i); });
  const turned = (x: number, y: number, angle: number, body: string) => `<g transform="translate(${x} ${y}) rotate(${angle})">${body}</g>`;
  const leaf = (x: number, y: number, angle: number) => turned(x, y, angle, '<ellipse rx="17" ry="7" fill="#5f8a3a"/>');
  const food: Record<string, string> = {
    olives: spots(19, 96, (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="16" fill="${i % 3 ? '#2f2a33' : '#6d7a36'}"/><ellipse cx="${x - 6}" cy="${y - 5}" rx="5" ry="3" fill="#fff" opacity=".45"/>`),
    cheese: `${many(4, (i) => turned(150 + (i % 2) * 96, 156 + Math.floor(i / 2) * 88, i * 7 - 10, '<rect x="-42" y="-36" width="84" height="72" rx="6" fill="#fffdf4"/><rect x="-42" y="20" width="84" height="16" rx="6" fill="#dcd5bf"/>'))}${leaf(200, 200, 30)}${leaf(222, 214, -40)}`,
    melon: many(4, (i) => turned(128 + i * 48, 200 + (i % 2) * 10, 8, '<path d="M-20 -92 Q34 0 -20 92 Q-34 0 -20 -92z" fill="#f9b765" transform="scale(1.25 1)"/><path d="M-25 -92 Q42 0 -25 92" stroke="#8fa64c" stroke-width="10" fill="none" transform="scale(1.25 1)"/>')),
    shrimp: `<circle cx="200" cy="200" r="104" fill="#d97b2b"/>${spots(9, 78, (x, y, i) => turned(x, y, i * 47, '<path d="M-22 6 a22 22 0 1 1 34 14" stroke="#f4a184" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M14 22 l14 8 M14 22 l4 16" stroke="#d2583f" stroke-width="6"/>'))}`,
    yogurt: `<circle cx="200" cy="200" r="104" fill="#fdfbf3"/><path d="M200 200 m-10 0 a18 18 0 1 1 26 14 a40 40 0 1 1 -50 -44 a68 68 0 1 1 20 122" stroke="#d9d4c3" stroke-width="10" fill="none"/>${leaf(180, 150, 20)}${leaf(246, 226, 80)}<circle cx="214" cy="190" r="16" fill="#c8a43a" opacity=".8"/>`,
    peppers: many(5, (i) => turned(200 + (i - 2) * 38, 200, i * 6 - 12, `<path d="M-18 -84 q36 -14 36 40 q0 80 -16 124 q-26 -40 -26 -100 q0 -50 6 -64z" fill="${i % 2 ? '#c53a24' : '#e0632b'}"/><path d="M-2 -88 l4 -20" stroke="#6b7a36" stroke-width="8"/>`)),
    beans: `<circle cx="200" cy="200" r="104" fill="#d9963f"/>${spots(24, 92, (x, y, i) => turned(x, y, i * 61, '<path d="M-18 0 q0 -14 18 -10 q18 -4 18 10 q-6 12 -18 6 q-12 6 -18 -6z" fill="#fbf0d8"/>'))}${leaf(170, 230, 10)}`,
    leaves: many(8, (i) => turned(148 + (i % 2) * 104, 118 + Math.floor(i / 2) * 54, i % 2 ? 5 : -5, '<rect x="-48" y="-21" width="96" height="42" rx="20" fill="#5c6f33"/><path d="M-30 -14 q30 14 60 0 M-30 6 q30 14 60 0" stroke="#7f9450" stroke-width="4" fill="none"/>')),
    bread: many(4, (i) => turned(140 + i * 40, 200 + (i % 2) * 8, 12, '<rect x="-24" y="-82" width="48" height="164" rx="22" fill="#b8763a"/><rect x="-17" y="-74" width="34" height="148" rx="16" fill="#f3ddb0"/>')),
    fish: turned(200, 200, -24, '<path d="M-126 0 Q-20 -76 84 -8 L128 -44 Q114 0 128 44 L84 8 Q-20 76 -126 0z" fill="#8c9ba0"/><path d="M-60 -34 l24 68 M-26 -40 l24 78 M10 -36 l20 66" stroke="#4d4038" stroke-width="7"/><circle cx="-92" cy="-6" r="7" fill="#1a1a1a"/><path d="M40 70 a34 34 0 0 1 68 0z" fill="#f2cf47"/>'),
    salad: spots(16, 92, (x, y, i) => (i % 2 ? `<circle cx="${x}" cy="${y}" r="24" fill="#cf3b28"/><circle cx="${x}" cy="${y}" r="13" fill="#e8745c"/>` : `<circle cx="${x}" cy="${y}" r="24" fill="#4f8a46"/><circle cx="${x}" cy="${y}" r="19" fill="#cfe3ae"/>`)),
  };
  const rims: [string, string][] = [['#f6f1e6', '#e6dfcf'], ['#dfe9ea', '#c9d8da'], ['#f3e6d0', '#e2d0b3']];
  Object.entries(food).forEach(([name, body], i) => {
    const [rim, well] = rims[i % 3]!;
    add(`the-table/${name}`, 400, 400, `<circle cx="200" cy="208" r="190" fill="#000" opacity=".35"/><circle cx="200" cy="198" r="188" fill="${rim}"/><circle cx="200" cy="198" r="170" fill="none" stroke="${['#3f7f8c', '#a5492f', '#5b7a3d'][i % 3]}" stroke-width="5" opacity=".7"/><circle cx="200" cy="200" r="136" fill="${well}"/>${body}<path d="M60 130 a160 160 0 0 1 90 -80" stroke="#fff" stroke-width="${7 + r()}" fill="none" opacity=".5"/>`, 78);
  });
}

// 23:30 last boat: the horizon is at 45 % of the height
{
  const horizon = 0.45 * H;
  add('last-boat/water', W, H, `<defs>${vertical('g', [[0, '#0a1a22'], [1, '#3b7280']])}${vertical('w', [[0, '#2a5f6c'], [1, '#081a21']])}${glow('l', '#f2a65a')}</defs>${rect(0, 0, W, horizon, 'url(#g)')}${many(44, (i) => rect(i * 56, horizon - 20 - ((i * 37) % 66), 58, 90, '#0b2028'))}${many(90, (i) => rect((i * 173) % W, horizon - 6 - ((i * 31) % 64), 6, 7, i % 4 ? '#f7c481' : '#ffe9c4', 'opacity=".8"'))}${rect(0, horizon, W, H - horizon, 'url(#w)')}${many(16, (i) => glitter(330 + i, 70 + i * 156, horizon + 8, H - 130, 90, i % 5 ? '#f2a65a' : '#8fc3bd', 12))}${rect(0, 1130, W, 220, '#0a1418')}${rect(0, 1130, W, 12, '#2c4048')}<circle cx="430" cy="700" r="460" fill="url(#l)" opacity=".4"/><path d="M80 640 H800 V1132 H80z" fill="#0d1b20"/><path d="M40 640 L440 540 L840 640z" fill="#142930"/>${many(4, (i) => rect(130 + i * 165, 720, 120, 220, i === 1 ? '#c98d49' : '#5c4125'))}${many(13, (i) => rect(110 + i * 54, 960, 8, 172, '#56707a'))}${rect(100, 960, 680, 10, '#56707a')}${rect(100, 1050, 680, 8, '#56707a')}${tag(W, H, 'LAST BOAT')}`);
  add('last-boat/boat', 900, 330, `<path d="M20 214 H880 L836 300 H78z" fill="#dfe3dd"/><path d="M36 250 H862 L836 300 H78z" fill="#9c3d2b"/>${rect(110, 130, 650, 86, '#e9ece6')}${rect(190, 62, 460, 70, '#dfe3dd')}${rect(560, 0, 74, 64, '#c98f3c')}${rect(560, 12, 74, 16, '#1c2a2f')}${many(12, (i) => rect(134 + i * 51, 150, 34, 38, i % 5 === 3 ? '#4b3a26' : '#ffd38f'))}${many(8, (i) => rect(214 + i * 53, 78, 34, 32, i % 3 ? '#ffd38f' : '#5a4326'))}`);
}

// 02:00 the strait: wooden houses right at the water, a lamp in front of each
{
  const woods = ['#8c3f35', '#d9cdb8', '#6f8a8c', '#c08a4d', '#e6dcc8', '#7a5a72', '#5f7d62'];
  const house = (i: number) => {
    const x = 20 + i * 342, top = 330 + (i % 3) * 64, w = 318, wall = woods[i]!;
    return `${rect(x, top, w, 700 - (i % 3) * 64, wall)}${many(9, (k) => rect(x, top + 60 + k * 72, w, 3, '#000', 'opacity=".14"'))}<path d="M${x - 24} ${top + 4} L${x + w / 2} ${top - 126} L${x + w + 24} ${top + 4}z" fill="#3a2a27"/>${rect(x + 88, top + 210, 142, 190, '#fff', 'opacity=".13"')}${rect(x + 78, top + 396, 162, 14, '#f3ead8')}${many(9, (k) => { const on = (i * 5 + k * 3) % 7 < 3; const px = x + 34 + (k % 3) * 92, py = top + 62 + Math.floor(k / 3) * 176; return `${rect(px - 7, py - 7, 74, 126, '#f3ead8')}${rect(px, py, 60, 112, on ? '#ffd28a' : '#2b3a40')}${rect(px + 28, py, 4, 112, '#f3ead8')}`; })}`;
  };
  add('the-strait/houses', W, H, `<defs>${vertical('g', [[0, '#2c5f70'], [0.7, '#86aeb0']])}${vertical('w', [[0, '#2f5863'], [1, '#0b2028']])}${glow('l', '#ffcf8a')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/><path d="M0 420 Q500 150 1100 300 T2400 230 V900 H0z" fill="#3f6b76"/>${many(40, (i) => rect((i * 211) % W, 330 + ((i * 53) % 200), 7, 9, '#f7c481', 'opacity=".7"'))}${many(7, house)}${rect(0, 1000, W, 34, '#8d9a98')}${rect(0, 1034, W, 316, 'url(#w)')}${many(7, (i) => `<circle cx="${191 + i * 342}" cy="860" r="250" fill="url(#l)" opacity=".5"/>${rect(187 + i * 342, 830, 8, 172, '#1c2a2f')}<circle cx="${191 + i * 342}" cy="826" r="15" fill="#fff0cf"/>${glitter(820 + i, 191 + i * 342, 1044, 1330, 150, '#ffcf8a', 22)}`)}<path d="M900 1050 q120 40 250 0 l-24 44 h-200z" fill="#3a2a27"/>${tag(W, H, 'THE STRAIT')}`);
}

// 03:40 soup: seen from the street, through the window
add('soup/room', W, H, `<defs>${vertical('g', [[0, '#c77a35'], [1, '#6a3a18']])}${glow('l', '#ffe0a3')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(105, (i) => rect((i % 15) * 162, 60 + Math.floor(i / 15) * 90, 156, 84, '#fff', `opacity="${0.05 + (i % 4) * 0.02}"`))}${many(4, (i) => `${rect(396 + i * 540, 0, 6, 150, '#2a1a0f')}<circle cx="${399 + i * 540}" cy="190" r="330" fill="url(#l)" opacity=".75"/><path d="M${345 + i * 540} 196 q54 -96 108 0z" fill="#8e2f22"/>`)}${figure(1240, 1010, 2.15, shirts['soup-cook'], '<path d="M-31 -262 a31 31 0 0 1 62 0z" fill="#f3efe4"/><path d="M-30 -96 h60 v-86 h-60z" fill="#b5533a"/>')}${rect(0, 760, W, 26, '#f0e2c6')}${rect(0, 786, W, 260, '#8a4f28')}${many(3, (i) => `<ellipse cx="${860 + i * 380}" cy="752" rx="150" ry="30" fill="#dfe3dd"/>${rect(710 + i * 380, 660, 300, 96, '#b7beb8')}<ellipse cx="${860 + i * 380}" cy="660" rx="150" ry="32" fill="#e3a550"/><path d="M${820 + i * 380} 620 q-40 -70 10 -130 q40 -60 0 -130" stroke="#fff3da" stroke-width="26" fill="none" opacity=".28" stroke-linecap="round"/>`)}${[[300, '#2f5866'], [620, '#4d5b39'], [1790, '#74382c'], [2130, '#3a3f58']].map(([x, shirt]) => figure(x as number, 1330, 2.05, shirt as string)).join('')}${[[210, 930], [700, 930], [1700, 930], [2230, 930]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="76" ry="20" fill="#fdf6e6"/><ellipse cx="${x}" cy="${y! - 4}" rx="60" ry="13" fill="#d99a4a"/>`).join('')}${tag(W, H, 'SOUP')}`);

// The four
const ring = (x: number, y: number, size: number) => `<g transform="translate(${x} ${y}) scale(${size})"><circle r="70" fill="none" stroke="#b5682c" stroke-width="44"/><circle r="72" fill="none" stroke="#d08a45" stroke-width="22"/>${many(26, (i) => `<ellipse cx="${Math.cos(i * 0.483) * (60 + (i % 3) * 14)}" cy="${Math.sin(i * 0.483) * (60 + (i % 3) * 14)}" rx="7" ry="4" transform="rotate(${i * 37} ${Math.cos(i * 0.483) * (60 + (i % 3) * 14)} ${Math.sin(i * 0.483) * (60 + (i % 3) * 14)})" fill="#f3dfae"/>`)}</g>`;
const looks: Record<string, { shirt: string; back: [string, string]; extra: string }> = {
  deckhand: { shirt: shirts.deckhand, back: ['#17414f', '#07161c'], extra: `<path d="M646 480 q154 -110 308 0 l-6 -70 q-148 -110 -296 0z" fill="#16262c"/><path d="M640 482 q160 -56 320 0 l0 20 q-160 -50 -320 0z" fill="#0b1519"/><path d="M700 640 q100 120 200 0 q-4 84 -100 84 q-96 0 -100 -84z" fill="#6b5a4e"/>` },
  angler: { shirt: shirts.angler, back: ['#26443f', '#0a1716'], extra: `<path d="M640 500 q160 -90 320 0 l-20 -90 q-140 -90 -280 0z" fill="#53602a"/><path d="M600 506 q200 -60 400 0 q-200 24 -400 0z" fill="#434e22"/><path d="M728 640 q72 -40 144 0 q-20 30 -72 14 q-52 16 -72 -14z" fill="#d8d3c8"/>` },
  'soup-cook': { shirt: shirts['soup-cook'], back: ['#6a3b1c', '#1f0f06'], extra: `<path d="M648 500 a152 160 0 0 1 304 0 q-152 -96 -304 0z" fill="#2a1f1b"/><path d="M640 960 l40 -110 h240 l40 110 v240 h-320z" fill="#b5533a"/><path d="M738 640 q62 -30 124 0 q-62 26 -124 0z" fill="#2a1f1b"/>` },
  'simit-seller': { shirt: shirts['simit-seller'], back: ['#5c4a3c', '#1d1713'], extra: `<path d="M648 490 a152 160 0 0 1 304 0 q-80 -70 -304 0z" fill="#8f8a84"/>${rect(470, 316, 660, 36, '#8a5a34', 'rx="12"')}<ellipse cx="800" cy="372" rx="120" ry="30" fill="#e9e4d8"/>${many(5, (i) => ring(560 + i * 120, 270, 0.72))}${many(4, (i) => ring(620 + i * 120, 200, 0.72))}` },
};
for (const person of people) {
  const { shirt, back, extra } = looks[person.slug]!;
  add(`people/${person.slug}`, 1600, 1200, `<defs>${vertical('g', [[0, back[0]], [1, back[1]]])}${glow('l', '#f2a65a')}</defs><rect width="1600" height="1200" fill="url(#g)"/><circle cx="1080" cy="300" r="640" fill="url(#l)" opacity=".5"/><path d="M400 1200 q0 -400 400 -400 q400 0 400 400z" fill="${shirt}"/><rect x="730" y="660" width="140" height="190" rx="60" fill="#a06d4d"/><ellipse cx="800" cy="540" rx="150" ry="180" fill="${skin}"/>${extra}${tag(1600, 1200, person.name.toUpperCase())}`);
}
const small = (body: string, top: string, bottom: string) => `<defs>${vertical('g', [[0, top], [1, bottom]])}${glow('l', '#f2a65a')}</defs><rect width="1200" height="900" fill="url(#g)"/>${body}`;
const fish = (x: number, y: number, size: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M-120 0 Q-20 -70 90 -8 L150 -44 Q134 0 150 44 L90 8 Q-20 70 -120 0z" fill="#9fb8bd"/><path d="M-90 -6 Q0 -44 90 -6 Q0 -20 -90 -6z" fill="#eef4f2"/><circle cx="-84" cy="-6" r="7" fill="#14252b"/></g>`;
const details: Record<string, string[]> = {
  deckhand: [
    small(`${rect(0, 620, 1200, 280, '#2a3d44')}${rect(500, 330, 200, 330, '#1a262b')}<ellipse cx="600" cy="330" rx="150" ry="44" fill="#26363c"/>${many(5, (i) => `<ellipse cx="600" cy="${450 + i * 36}" rx="${150 + (i % 2) * 14}" ry="36" fill="none" stroke="#d8c39a" stroke-width="26"/>`)}<path d="M740 590 Q960 640 1200 480" stroke="#d8c39a" stroke-width="26" fill="none"/>`, '#5d8291', '#1a3640'),
    small(`<path d="M120 900 L520 420 H760 L1080 900z" fill="#7d6a55"/>${many(7, (i) => `<path d="M${168 + i * 56} ${842 - i * 66} H${1040 - i * 46}" stroke="#4d4034" stroke-width="12"/>`)}<path d="M120 900 V620 L520 200 M1080 900 V620 L760 200" stroke="#e6e4da" stroke-width="16" fill="none"/>`, '#c89a7c', '#31515c'),
    small(`<path d="M600 260 L1100 900 H100z" fill="#dfeae8" opacity=".85"/>${many(40, (i) => `<ellipse cx="${600 + Math.sin(i * 2.4) * (30 + i * 11)}" cy="${290 + i * 15}" rx="${20 + i * 3}" ry="${8 + i * 0.6}" fill="#fff" opacity=".6"/>`)}`, '#e0a987', '#2d5c69'),
  ],
  angler: [
    small(`${rect(0, 620, 1200, 34, '#6b8791')}${many(20, (i) => rect(i * 62, 640, 10, 260, '#4c6670'))}${many(6, (i) => `<path d="M${90 + i * 190} 860 L${250 + i * 190} 60" stroke="#caa66a" stroke-width="13"/><circle cx="${128 + i * 190}" cy="680" r="26" fill="#1c2a2f"/>`)}`, '#0d2933', '#1d4650'),
    small(`<path d="M250 260 H950 L870 860 H330z" fill="#3f6f86"/><ellipse cx="600" cy="260" rx="350" ry="110" fill="#5c8fa6"/><ellipse cx="600" cy="266" rx="310" ry="88" fill="#15323c"/>${fish(500, 250, 1.1, 14)}${fish(690, 270, 1, -20)}${fish(600, 310, 1.05, 4)}`, '#5a6a66', '#1c2826'),
    small(`${many(8, (i) => glitter(120 + i, 80 + i * 150, 0, 900, 130, ['#f2a65a', '#ffd99c', '#e2674a', '#8fc3bd'][i % 4]!, 26))}`, '#0c2831', '#050f14'),
  ],
  'soup-cook': [
    small(`<ellipse cx="600" cy="560" rx="500" ry="240" fill="#c6cbc5"/><ellipse cx="600" cy="546" rx="450" ry="205" fill="#d99a4a"/><ellipse cx="520" cy="520" rx="200" ry="70" fill="#ecb867" opacity=".7"/><path d="M660 540 Q820 300 1000 60" stroke="#dfe3dd" stroke-width="30" fill="none" stroke-linecap="round"/><ellipse cx="640" cy="560" rx="100" ry="50" fill="#eef0ea"/>`, '#5a3218', '#241208'),
    small(`${rect(0, 560, 1200, 340, '#8a5a34')}${many(5, (i) => `<ellipse cx="${200 + i * 130}" cy="${540 - (i % 2) * 30}" rx="84" ry="62" fill="#f0cf45"/><path d="M${130 + i * 130} ${536 - (i % 2) * 30} q70 -50 120 -20" stroke="#f9e78a" stroke-width="10" fill="none"/>`)}<ellipse cx="960" cy="600" rx="150" ry="54" fill="#f1ede2"/><path d="M840 590 Q960 480 1080 590z" fill="#b8321f"/>`, '#6d4324', '#2b170a'),
    small(`${rect(90, 80, 1020, 740, '#f3e3c8', 'opacity=".5"')}${many(14, (i) => `<ellipse cx="${(i * 173) % 1200}" cy="${160 + ((i * 97) % 600)}" rx="230" ry="130" fill="#fff6e6" opacity=".2"/>`)}${rect(590, 80, 20, 740, '#3c2413')}${rect(70, 60, 1060, 30, '#3c2413')}${rect(70, 810, 1060, 30, '#3c2413')}`, '#c98b4c', '#8a4f22'),
  ],
  'simit-seller': [
    small(many(12, (i) => ring(170 + (i % 4) * 290 + (Math.floor(i / 4) % 2) * 60, 180 + Math.floor(i / 4) * 280, 1.6)), '#7a5130', '#3a2212'),
    small(`<ellipse cx="600" cy="690" rx="330" ry="90" fill="#e9e4d8"/>${rect(170, 540, 860, 60, '#8a5a34', 'rx="18"')}${many(6, (i) => ring(270 + i * 132, 480, 0.8))}${many(5, (i) => ring(336 + i * 132, 390, 0.8))}${many(4, (i) => ring(402 + i * 132, 300, 0.8))}`, '#a9b8c0', '#5d6f78'),
    small(`${rect(0, 520, 1200, 380, '#8d8a84')}${many(8, (i) => rect(i * 160, 520, 6, 380, '#76736d'))}${rect(0, 420, 1200, 100, '#b7c7cc')}${rect(860, 260, 300, 270, '#e6dccb')}${rect(840, 236, 340, 34, '#a0453a')}${many(3, (i) => rect(890 + i * 90, 330, 56, 110, '#4a5a62'))}<circle cx="320" cy="260" r="420" fill="url(#l)" opacity=".5"/>`, '#dbe3e4', '#f3e2cb'),
  ],
};
for (const [slug, bodies] of Object.entries(details)) bodies.forEach((body, i) => add(`people/${slug}-${i + 1}`, 1200, 900, body + tag(1200, 900, `${slug.toUpperCase()} ${i + 1}`)));
