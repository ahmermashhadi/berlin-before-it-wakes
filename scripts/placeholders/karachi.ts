import { people } from '../../src/content/karachi/people.ts';
import { windows } from '../../src/content/karachi/windows.ts';
import { add as draw, asOpened, glow, H, random, tag, vertical, W } from './draw.ts';

const add = (file: string, width: number, height: number, body: string, quality?: number) => draw(`karachi/${file}`, width, height, body, quality);
const pc = (value: number, of: number) => (value / 100) * of;
const rect = (x: number, y: number, w: number, h: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const many = (count: number, one: (i: number) => string) => Array.from({ length: count }, (_, i) => one(i)).join('');

/** Everyone keeps one shirt color, so readers can recognize them at 01:00. */
const shirts = { fisher: '#2f8f95', 'chai-maker': '#dda23a', 'bus-driver': '#7d62b3', 'grill-cook': '#c2402c' };
const skin = '#8f5f3f';
const hair = '#17100d';

/** A standing person seen from the front, 300 high, feet at 0 0. */
const figure = (x: number, y: number, size: number, shirt: string, extra = '') =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-34 0 L-30 -110 H30 L34 0 H8 L0 -80 L-8 0Z" fill="#d9d0bd"/><path d="M-50 -95 q-6 -130 50 -130 q56 0 50 130z" fill="${shirt}"/><circle cy="-256" r="30" fill="${skin}"/><path d="M-31 -258 a31 31 0 0 1 62 0 q-31 -18 -62 0z" fill="${hair}"/>${extra}</g>`;

const tank = (x: number, y: number, fill: string) => `${rect(x, y - 62, 70, 62, fill, 'rx="10"')}${rect(x + 20, y - 72, 30, 12, fill)}`;
const dish = (x: number, y: number, fill: string) => `<path d="M${x} ${y} v-34" stroke="${fill}" stroke-width="6"/><ellipse cx="${x}" cy="${y - 48}" rx="30" ry="22" transform="rotate(-28 ${x} ${y - 48})" fill="${fill}"/>`;
const laundry = (x: number, y: number, w: number, colors: string[]) =>
  `<path d="M${x} ${y} q${w / 2} 26 ${w} 0" stroke="#0b1f22" stroke-width="4" fill="none"/>${colors.map((c, i) => rect(x + 24 + i * (w / colors.length), y + 12, w / colors.length - 26, 70 + (i % 2) * 24, c)).join('')}`;

// 04:45 before
{
  const r = random(45);
  const sky = `<defs>${vertical('g', [[0, '#03100f'], [0.55, '#0b2c31'], [1, '#1c4c4b']])}${glow('m', '#cfe3d4')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(70, () => `<circle cx="${r() * W}" cy="${r() * H * 0.45}" r="${0.6 + r() * 1.5}" fill="#e6f0dc" opacity="${0.15 + r() * 0.5}"/>`)}<circle cx="1610" cy="230" r="150" fill="url(#m)" opacity=".3"/><path d="M1630 180 a54 54 0 1 0 34 92 a44 44 0 1 1 -34 -92z" fill="#efe6c8"/>`;
  add('before/sky', W, H, sky);

  let far = '';
  for (let x = -20; x < W; ) {
    const w = 110 + r() * 170, h = 330 + r() * 260, y = H - 260 - h;
    far += rect(x, y, w, H - y, '#123b3f') + (r() > 0.5 ? tank(x + 24, y, '#123b3f') : dish(x + w / 2, y, '#123b3f'));
    x += w - 6;
  }
  far += `<path d="M1392 1000 V330 h56 V1000z M1376 420 h88 v26 h-88z M1384 330 h72 l-36 -120z" fill="#123b3f"/><path d="M1130 720 a130 150 0 0 1 220 0z" fill="#123b3f"/><circle cx="1420" cy="196" r="9" fill="#f5ab45"/>`;
  add('before/far', W, H, far);

  const fronts = [[0, 21.2, 33, '#0a2427'], [21.2, 27.3, 27, '#0c2a2d'], [48.5, 20.5, 35, '#08201f'], [69, 31, 29, '#0b2629']] as const;
  let houses = '';
  for (const [left, width, top, color] of fronts) {
    const x = pc(left, W), y = pc(top, H), w = pc(width, W);
    houses += rect(x, y, w - 4, H - y, color) + rect(x - 8, y - 20, w + 12, 24, '#143a3d') + tank(x + 60, y - 18, '#0f3134') + dish(x + w - 110, y - 18, '#123539');
    houses += laundry(x + 170, y - 62, w * 0.42, ['#1d4b4c', '#3a3a35', '#173f42', '#4a3530']);
    // One balcony along each floor
    for (const top2 of [47.8, 59.3, 70.8]) houses += rect(x + 10, pc(top2, H), w - 24, 10, '#1a4548') + many(Math.floor((w - 24) / 26), (i) => rect(x + 14 + i * 26, pc(top2, H) - 44, 5, 44, '#123639')) + rect(x + 10, pc(top2, H) - 48, w - 24, 7, '#1a4548');
  }
  houses += windows
    .map(([l, t, w, h], i) => {
      const x = pc(l, W), y = pc(t, H), ww = pc(w, W), hh = pc(h, H);
      return `${rect(x - 8, y - 8, ww + 16, hh + 16, '#173f42')}${rect(x, y, ww, hh, '#041214')}${rect(x + ww / 2 - 2, y, 4, hh, '#173f42')}${i % 5 === 2 ? rect(x - 4, y + hh + 10, ww * 0.8, 26, '#24504f', 'rx="3"') : ''}`;
    })
    .join('');
  add('before/houses', W, H, houses);

  const shutter = (x: number, w: number, c: string) => rect(x, 1080, w, 190, c) + many(9, (i) => rect(x, 1090 + i * 20, w, 3, '#04100f', 'opacity=".6"')) + rect(x - 8, 1040, w + 16, 42, '#0f3033');
  const wires = many(7, (i) => `<path d="M-20 ${560 + i * 22} Q600 ${700 + i * 30} 1180 ${520 + i * 12} T2420 ${600 + i * 26}" stroke="#020a0b" stroke-width="${3 + (i % 3)}" fill="none"/>`);
  const street = `<defs>${glow('l', '#f5ab45')}${vertical('s', [[0, '#061416'], [1, '#020708']])}</defs>${shutter(60, 340, '#0d2d30')}${shutter(1500, 330, '#0b282b')}${shutter(1890, 420, '#0d2d30')}<rect y="1250" width="${W}" height="100" fill="url(#s)"/>${wires}<rect x="1172" y="440" width="18" height="840" fill="#020a0b"/><rect x="1110" y="500" width="140" height="10" fill="#020a0b"/><path d="M1180 590 h-190" stroke="#020a0b" stroke-width="10"/><circle cx="985" cy="640" r="400" fill="url(#l)" opacity=".85"/><path d="M950 590 h70 l16 34 h-102z" fill="#ffe0a6"/><ellipse cx="985" cy="1290" rx="430" ry="42" fill="#f5ab45" opacity=".2"/>
  <g transform="translate(560 1050)"><path d="M0 196 V60 Q0 0 60 0 H250 Q290 0 306 60 L346 130 Q372 150 372 196z" fill="#0f4a40"/><path d="M84 150 V44 H196 V196 H150 Q150 150 84 150z M214 44 H262 L296 120 H214z" fill="#041214"/><path d="M0 44 Q0 -8 60 -8 H250 Q296 -8 306 44z" fill="#d9a53a"/><rect y="150" width="84" height="12" fill="#b2473a"/><rect x="214" y="138" width="132" height="8" fill="#d9a53a"/>${many(6, (i) => `<circle cx="${18 + i * 50}" cy="36" r="9" fill="${i % 2 ? '#b2473a' : '#f3ead2'}"/>`)}<circle cx="60" cy="202" r="34" fill="#010505"/><circle cx="330" cy="206" r="30" fill="#010505"/><circle cx="352" cy="146" r="11" fill="#ffe6b0"/></g>
  <path d="M1650 1268 q10 -44 60 -40 q50 -30 70 6 q26 4 22 34z" fill="#1b2a26"/>${tag(W, H, 'STREET')}`;
  add('before/street', W, H, street);

  // The same street for the front page, at night and at noon
  draw('front/karachi-night', W, H, asOpened([sky, far, houses, street]));
  const inTheSun: Record<string, string> = {
    '#123b3f': '#cdb893', '#0a2427': '#d9b98a', '#0c2a2d': '#e3cba2', '#08201f': '#c9a077', '#0b2629': '#dcc09a', '#143a3d': '#b08d63', '#0f3134': '#8fa3a0', '#123539': '#a89a80',
    '#1a4548': '#a3825a', '#123639': '#8c6f4c', '#173f42': '#a98a62', '#041214': '#4b4038', '#24504f': '#d5d2c4', '#1d4b4c': '#3f8f95', '#3a3a35': '#efe6d0', '#4a3530': '#c2503c', '#0b1f22': '#6b5a44',
    '#0d2d30': '#5f8f8a', '#0b282b': '#b5713f', '#0f3033': '#8a6a48', '#04100f': '#5a4a38', '#061416': '#b9a07a', '#020708': '#a18862', '#020a0b': '#4a4036', '#0f4a40': '#1f8a72', '#1b2a26': '#7a6448', '#ffe0a6': '#e9dfca',
  };
  const sunny = (drawing: string) => Object.entries(inTheSun).reduce((all, [night, day]) => all.replaceAll(night, day), drawing);
  const unlit = sunny(street).replace(/<circle [^>]*url\(#l\)"[^>]*\/>/g, '').replace(/<ellipse cx="985" [^>]*\/>/g, '');
  draw('front/karachi-day', W, H, `<defs>${vertical('d', [[0, '#8fc0cf'], [0.6, '#e6dcc0'], [1, '#f1dfb8']])}</defs>${asOpened([`<rect width="${W}" height="${H}" fill="url(#d)"/>`, sunny(far), sunny(houses), unlit])}`);
}

// 05:08 the call: one picture of dark roofs, and six rings of light over it
{
  const r = random(508);
  const minaret = { x: 1330, y: 760 };
  type Roof = { x: number; y: number; w: number; d: number; h: number; ring: number; seed: number };
  const roofs: Roof[] = [];
  for (let row = 0; row < 9; row++) {
    const near = row / 8;
    const y = 560 + near ** 1.35 * 690;
    const w = 120 + near * 250;
    for (let x = -80 - r() * w * 0.5; x < W; x += w * (0.98 + r() * 0.12)) {
      const size = w * (0.78 + r() * 0.2);
      const distance = Math.hypot((x + size / 2 - minaret.x) / 1.15, (y - minaret.y) * 1.9);
      roofs.push({ x, y: y - r() * 26, w: size, d: 26 + near * 52, h: 70 + near * 190, ring: Math.min(5, Math.floor(distance / 235)), seed: r() });
    }
  }
  const at = (roof: Roof, lit: boolean) => {
    const { x, y, w, d, h, seed } = roof;
    // A flat roof with a low wall around it, seen from a little above.
    const deck = (inset: number, fill: string) => `<path d="M${x + inset} ${y - inset * 0.4} l${d * 0.14} ${-d + inset * 0.8} h${w - d * 0.28 - inset * 2} l${d * 0.14} ${d - inset * 0.8}z" fill="${fill}"/>`;
    const top = deck(0, lit ? '#e0a256' : '#1f5153') + deck(9, lit ? '#8a5426' : '#0e2f32');
    const count = Math.max(2, Math.floor(w / 62));
    const pane = (w - 24) / count;
    const panes = many(count * 2, (i) => {
      const on = (i * 7 + Math.floor(seed * 13)) % 5 < 3;
      return lit && !on ? '' : rect(x + 14 + (i % count) * pane, y + h * (i < count ? 0.18 : 0.56), pane * 0.55, h * 0.24, lit ? '#ffcf7d' : '#05171a', 'rx="2"');
    });
    if (lit) return `${top}${rect(x, y, w, 7, '#ffd891')}${panes}`;
    return `${rect(x, y, w, h + 260, seed > 0.5 ? '#0a2528' : '#0c2b2e')}${top}${rect(x, y, w, 7, '#1b484a')}${panes}${seed > 0.55 ? tank(x + w * 0.6, y - d * 0.3, '#1a4447') : ''}${seed < 0.2 ? dish(x + w * 0.4, y - d * 0.3, '#1a4447') : ''}`;
  };
  const tower = `<path d="M${minaret.x - 34} 800 V330 h68 V800z M${minaret.x - 56} 430 h112 v24 h-112z M${minaret.x - 44} 330 h88 v-16 h-88z M${minaret.x - 34} 314 q34 -110 68 0z" fill="#1d4d4e"/><path d="M${minaret.x - 330} 800 q0 -190 150 -190 q150 0 150 190z" fill="#174245"/><rect x="${minaret.x - 183}" y="560" width="6" height="56" fill="#1d4d4e"/>`;
  add('the-call/roofs', W, H, `<defs>${vertical('g', [[0, '#04110f'], [0.3, '#0c3034'], [0.45, '#245453']])}${glow('l', '#ffca78')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(40, () => `<circle cx="${r() * W}" cy="${r() * 420}" r="${0.6 + r() * 1.4}" fill="#e6f0dc" opacity="${0.2 + r() * 0.4}"/>`)}${roofs.filter((roof) => roof.y < 700).map((roof) => at(roof, false)).join('')}${tower}${roofs.filter((roof) => roof.y >= 700).map((roof) => at(roof, false)).join('')}<circle cx="${minaret.x}" cy="380" r="150" fill="url(#l)" opacity=".7"/>${tag(W, H, 'THE CALL')}`);
  for (let ring = 0; ring < 6; ring++) {
    const lit = roofs.filter((roof) => roof.ring === ring);
    const halo = lit.map((roof) => `<ellipse cx="${roof.x + roof.w / 2}" cy="${roof.y + roof.h * 0.3}" rx="${roof.w * 0.8}" ry="${roof.h * 0.8}" fill="url(#l)" opacity=".28"/>`).join('');
    // Two thirds of the size: six pictures load for this one chapter.
    add(`the-call/ring-${ring + 1}`, 1600, 900, `<defs>${glow('l', '#ffb552')}</defs><g transform="scale(${1600 / W})">${halo}${lit.map((roof) => at(roof, true)).join('')}</g>`, 60);
  }
}

const boat = (x: number, y: number, size: number, hull: string, trim: string) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-260 -60 Q-200 60 -120 66 H130 Q230 50 290 -110 Q180 -50 100 -46 H-120z" fill="${hull}"/><path d="M-252 -46 Q-120 -28 100 -30 Q190 -34 284 -92" stroke="${trim}" stroke-width="12" fill="none"/><path d="M-230 -20 Q-110 4 100 0 Q180 -6 262 -54" stroke="${trim}" stroke-width="5" fill="none" opacity=".7"/><rect x="-90" y="-120" width="110" height="78" fill="${hull}"/><rect x="-98" y="-130" width="126" height="12" fill="${trim}"/><path d="M60 -46 V-330 M60 -300 L-90 -120 M60 -300 L250 -90" stroke="${hull}" stroke-width="8" fill="none"/><path d="M60 -330 l44 12 l-44 14z" fill="${trim}"/></g>`;
const fish = (x: number, y: number, size: number, turn: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M-90 0 Q-30 -34 50 -14 L92 -34 Q80 0 92 34 L50 14 Q-30 34 -90 0z" fill="#b9c9c8"/><path d="M-84 -3 Q-30 -30 50 -13 L30 0z" fill="#6f8f94"/><circle cx="-64" cy="-4" r="5" fill="#0a1a1c"/></g>`;

// 05:25 harbour
{
  const tall = (body: string, name: string): [number, number, string] => [900, 1150, `<defs>${vertical('g', [[0, '#0a2a2f'], [1, '#04100f']])}${glow('l', '#f5ab45')}</defs><rect width="900" height="1150" fill="url(#g)"/>${body}${tag(900, 1150, name)}`];
  const wide = (body: string, name: string): [number, number, string] => [1200, 900, `<defs>${vertical('g', [[0, '#0a2a2f'], [1, '#04100f']])}${glow('l', '#f5ab45')}</defs><rect width="1200" height="900" fill="url(#g)"/>${body}${tag(1200, 900, name)}`];
  const basket = (cx: number, cy: number, rx: number, seed: number) => {
    const r = random(seed);
    return `<ellipse cx="${cx}" cy="${cy + 40}" rx="${rx + 34}" ry="${rx * 0.72 + 30}" fill="#6b4524"/>${many(26, (i) => `<path d="M${cx + Math.cos(i * 0.242) * (rx + 30)} ${cy + 40 + Math.sin(i * 0.242) * (rx * 0.72 + 26)} L${cx + Math.cos(i * 0.242) * rx} ${cy + Math.sin(i * 0.242) * rx * 0.72}" stroke="#a87440" stroke-width="12"/>`)}<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.72}" fill="#0c2226"/>${many(34, () => { const a = r() * 6.28, q = Math.sqrt(r()) * 0.8; return fish(cx + Math.cos(a) * rx * q, cy + Math.sin(a) * rx * 0.72 * q, 0.9 + r() * 0.5, r() * 360); })}`;
  };
  add('harbour/01', ...tall(`<circle cx="640" cy="180" r="420" fill="url(#l)" opacity=".7"/><path d="M-40 1150 V640 Q360 620 700 130 L780 150 Q760 700 520 1150z" fill="#1f6d72"/><path d="M-40 720 Q400 690 716 200" stroke="#f0c04c" stroke-width="34" fill="none"/><path d="M-40 800 Q420 760 730 300" stroke="#c2402c" stroke-width="22" fill="none"/><path d="M-40 880 Q420 840 738 400" stroke="#f3ead2" stroke-width="10" fill="none"/><g transform="translate(470 660)">${many(8, (i) => `<ellipse cy="-46" rx="17" ry="34" transform="rotate(${i * 45})" fill="#f0c04c"/>`)}<circle r="22" fill="#c2402c"/></g><path d="M-40 1080 Q450 1040 900 1090 V1150 H-40z" fill="#04181b"/>`, 'HARBOUR 01'));
  add('harbour/02', ...wide(`<circle cx="600" cy="80" r="620" fill="url(#l)" opacity=".8"/>${many(9, (i) => { const x = 110 + (i % 3) * 330 + Math.floor(i / 3) * 36, y = 600 - Math.floor(i / 3) * 190; return `<path d="M${x} ${y} h270 v170 h-270z" fill="#9cc9cb" opacity=".9"/><path d="M${x} ${y} l40 -36 h270 l-40 36z" fill="#d8efe9"/><path d="M${x + 270} ${y} l40 -36 v170 l-40 36z" fill="#6da2a7"/><path d="M${x + 30} ${y + 30} l60 90 M${x + 170} ${y + 24} l-30 70" stroke="#e9f8f3" stroke-width="5" opacity=".7"/>`; })}`, 'HARBOUR 02'));
  add('harbour/03', ...tall(`<circle cx="450" cy="300" r="620" fill="url(#l)" opacity=".5"/>${basket(450, 580, 340, 3)}`, 'HARBOUR 03'));
  add('harbour/04', ...tall(`${many(9, (i) => rect(i * 104, 0, 98, 1150, i % 2 ? '#3f2c1b' : '#4a3420'))}${many(9, (i) => `<ellipse cx="450" cy="600" rx="${60 + i * 38}" ry="${50 + i * 32}" fill="none" stroke="${i % 2 ? '#c9a56b' : '#b08b52'}" stroke-width="30"/>`)}<path d="M770 700 Q900 900 700 1160" stroke="#c9a56b" stroke-width="30" fill="none"/>`, 'HARBOUR 04'));
  add('harbour/05', ...wide(`<circle cx="850" cy="330" r="420" fill="url(#l)" opacity=".55"/><rect y="560" width="1200" height="340" fill="#071d21"/>${boat(270, 560, 0.95, '#123c40', '#f0c04c')}${boat(900, 580, 1.05, '#5b2a22', '#f3ead2')}${boat(560, 690, 1.35, '#0d2d31', '#c2402c')}${many(14, (i) => rect(80 + i * 78, 760 + (i % 4) * 28, 60, 5, '#f5ab45', 'opacity=".35"'))}`, 'HARBOUR 05'));
  add('harbour/06', ...tall(`<circle cx="450" cy="260" r="520" fill="url(#l)" opacity=".7"/><path d="M450 60 V330 M150 330 H750" stroke="#d9a53a" stroke-width="22"/><path d="M150 330 L60 640 M150 330 L240 640 M750 330 L660 720 M750 330 L840 720" stroke="#b9862c" stroke-width="7"/><path d="M40 640 h220 q-20 80 -110 80 q-90 0 -110 -80z M640 720 h220 q-20 80 -110 80 q-90 0 -110 -80z" fill="#d9a53a"/>${fish(730, 700, 1.1, 8)}${fish(770, 670, 1, -14)}${many(3, (i) => rect(100 + i * 40, 560 - i * 34, 90 - i * 14, 80 + i * 30, '#33474a', 'rx="8"'))}`, 'HARBOUR 06'));
  add('harbour/07', ...tall(`<circle cx="700" cy="260" r="520" fill="url(#l)" opacity=".8"/>${rect(0, 980, 900, 170, '#051618')}<g transform="translate(430 1180) scale(3.1)"><path d="M-54 10 L-50 -120 q-2 -120 50 -120 q52 0 50 120 L54 10z" fill="${shirts.fisher}"/><path d="M38 -190 L78 -290 L58 -300 L18 -214z" fill="${skin}"/><circle cy="-270" r="31" fill="${skin}"/><path d="M-31 -276 a31 26 0 0 1 62 0z" fill="#f3ead2"/><path d="M-20 -262 q20 34 40 0 q-4 32 -20 32 q-16 0 -20 -32z" fill="#cfc8ba"/><path d="M-60 -312 h170 l-18 -44 h-134z" fill="#a87440"/>${fish(0, -360, 0.42, 6)}${fish(46, -362, 0.42, -10)}</g>`, 'HARBOUR 07'));
  add('harbour/08', ...wide(`<rect y="330" width="1200" height="570" fill="#04161a"/>${many(6, (i) => { const x = 110 + i * 196, y = 250 + (i % 3) * 26; return `<circle cx="${x}" cy="${y}" r="130" fill="url(#l)" opacity=".8"/><circle cx="${x}" cy="${y}" r="11" fill="#fff1cf"/>${many(11, (k) => rect(x - 34 + ((k * 13) % 20), 350 + k * 46, 60 - k * 3, 9, '#f5ab45', `opacity="${0.75 - k * 0.055}" rx="4"`))}`; })}`, 'HARBOUR 08'));
  add('harbour/09', ...tall(`${rect(0, 0, 900, 1150, '#0a2a2b')}${many(26, (i) => `<path d="M${i * 50 - 200} -20 Q${i * 50 + 60} 560 ${i * 50 - 160} 1180 M${i * 50 - 200} 1180 Q${i * 50 + 80} 560 ${i * 50 - 120} -20" stroke="#3f9a72" stroke-width="5" fill="none" opacity=".85"/>`)}${many(7, (i) => `<ellipse cx="${100 + i * 122}" cy="${250 + Math.sin(i * 1.1) * 70}" rx="46" ry="30" fill="#f0c04c"/>`)}${many(6, (i) => `<ellipse cx="${150 + i * 122}" cy="${810 + Math.cos(i * 1.2) * 60}" rx="46" ry="30" fill="#e0a83a"/>`)}`, 'HARBOUR 09'));
}

const kettle = (x: number, y: number, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-120 0 Q-150 -170 0 -180 Q150 -170 120 0z" fill="#c98f35"/><path d="M-96 -20 Q-116 -140 -20 -160" stroke="#f3cf7f" stroke-width="12" fill="none"/><path d="M108 -90 L210 -160 L222 -138 L118 -40z" fill="#b67d2a"/><path d="M-70 -176 Q0 -300 70 -176" stroke="#5c3a17" stroke-width="16" fill="none"/><rect x="-46" y="-196" width="92" height="20" rx="8" fill="#e0ab4d"/></g>`;
const glass = (x: number, y: number, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-30 -84 H30 L24 0 H-24z" fill="#e9f3ea" opacity=".35"/><path d="M-28 -62 H28 L23 -2 H-23z" fill="#c07a35"/><ellipse cy="-62" rx="28" ry="6" fill="#dc9a50"/></g>`;

// 05:42 chai
{
  const r = random(542);
  add('chai/stall', W, H, `<defs>${vertical('g', [[0, '#1a1008'], [1, '#2c1809']])}${glow('l', '#ffb552')}${glow('f', '#7fc4ff')}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${many(12, (i) => rect(i * 204, 0, 198, H, i % 2 ? '#2a180b' : '#24140a'))}<circle cx="956" cy="250" r="900" fill="url(#l)" opacity=".75"/>${rect(140, 470, 620, 16, '#5c3a1c')}${rect(1660, 470, 620, 16, '#5c3a1c')}${many(8, (i) => glass(190 + i * 74, 470, 0.95))}${many(8, (i) => glass(1710 + i * 74, 470, 0.95))}${rect(140, 250, 620, 14, '#5c3a1c')}${many(5, (i) => rect(180 + i * 116, 150, 78, 100, ['#8c3b2a', '#2f6d63', '#b98a35', '#40576b', '#8c3b2a'][i]!, 'rx="8"'))}${rect(1660, 250, 620, 14, '#5c3a1c')}${many(5, (i) => rect(1700 + i * 116, 150, 78, 100, ['#b98a35', '#40576b', '#8c3b2a', '#2f6d63', '#b98a35'][i]!, 'rx="8"'))}
  <path d="M956 0 V120" stroke="#0a0502" stroke-width="8"/><path d="M900 120 h112 l-20 44 h-72z" fill="#ffe3ac"/>${rect(0, 1010, W, 340, '#3b210f')}${rect(0, 1000, W, 22, '#6d4522')}<circle cx="560" cy="1000" r="180" fill="url(#f)" opacity=".7"/>${many(9, (i) => `<path d="M${480 + i * 20} 1000 q10 -${30 + r() * 26} 20 0z" fill="#8fd0ff"/>`)}${kettle(560, 962, 1.25)}${kettle(1900, 996, 0.95)}${many(2, (i) => glass(800 + i * 118, 1004, 1.25))}${many(3, (i) => glass(1440 + i * 118, 1004, 1.25))}${tag(W, H, 'CHAI')}`);
  // The pan tips over its left edge. The lip is at 100 260, straight above the glass.
  add('chai/pan', 1300, 480, `<path d="M620 120 Q900 30 1300 40 V330 Q900 330 640 210z" fill="${shirts['chai-maker']}"/><path d="M620 120 Q606 160 640 210 L666 204 L650 112z" fill="#f3ead2"/><path d="M520 118 L640 116 L650 206 L540 190 Q500 160 520 118z" fill="${skin}"/><g transform="translate(100 260) rotate(-28)"><rect x="236" y="26" width="290" height="24" rx="12" fill="#6d5a45"/><path d="M0 0 H244 V120 Q240 164 190 164 H60 Q14 160 8 120z" fill="#b9b4a8"/><path d="M0 0 H244 V20 H4z" fill="#e6e1d2"/><path d="M30 40 V120 Q34 142 62 146" stroke="#f5f1e4" stroke-width="10" fill="none" opacity=".8"/></g><path d="M470 128 q44 -26 78 -4 q10 30 -14 44 q-46 10 -64 -40z" fill="${skin}"/>`, 82);
  add('chai/glass', 640, 532, `<path d="M20 20 H620 L556 512 H84z" fill="#fff6e0" opacity=".1"/><path d="M20 20 L84 512 H556 L620 20" stroke="#fff6e0" stroke-width="12" fill="none" opacity=".55"/><path d="M20 20 H620" stroke="#fff6e0" stroke-width="7" opacity=".5"/><path d="M90 512 H550" stroke="#fff6e0" stroke-width="26" opacity=".4"/><path d="M92 70 L138 440" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".35"/>`, 82);
}

// 06:12 sunrise
function harbourLine(day: boolean) {
  const sky: [number, string][] = day ? [[0, '#a9c3bd'], [0.45, '#f0d9a6'], [0.62, '#ffc768']] : [[0, '#071d21'], [0.42, '#1d4c4c'], [0.56, '#8a7440'], [0.62, '#e2a13f']];
  const hull = day ? ['#5a4a3a', '#6d3a2c', '#3f5a58'] : ['#05181a', '#061c1e', '#04120f'];
  const trim = day ? '#f7ecd0' : '#3a4b3c';
  return `<defs>${vertical('s', sky)}${vertical('w', day ? [[0, '#ffd283'], [1, '#8fae9f']] : [[0, '#b98436'], [0.25, '#25504c'], [1, '#04120f']])}${glow('l', day ? '#fff3cf' : '#f5b54c')}</defs><rect width="${W}" height="${H}" fill="url(#s)"/><circle cx="1240" cy="${day ? 640 : 860}" r="${day ? 620 : 560}" fill="url(#l)"/>${day ? '<circle cx="1240" cy="640" r="92" fill="#fff8e2"/>' : ''}<rect y="840" width="${W}" height="510" fill="url(#w)"/>${many(24, (i) => rect(1240 - 150 + ((i * 53) % 120), 856 + i * 20, 220 - i * 5, 6, day ? '#fffbe9' : '#ffcf7a', 'opacity=".55"'))}${boat(420, 870, 0.8, hull[2]!, trim)}${boat(2020, 866, 0.72, hull[1]!, trim)}${boat(820, 930, 1.35, hull[0]!, trim)}${boat(1660, 960, 1.7, hull[1]!, trim)}${many(9, (i) => { const x = 900 + i * 96, y = 330 + ((i * 71) % 150); return `<path d="M${x} ${y} q16 -18 30 0 q14 -18 30 0" stroke="${day ? '#5a4a3a' : '#0a2a2c'}" stroke-width="6" fill="none"/>`; })}${tag(W, H, day ? 'SUNRISE DAY' : 'SUNRISE NIGHT')}`;
}
add('sunrise/night', W, H, harbourLine(false));
add('sunrise/day', W, H, harbourLine(true));

const flower = (x: number, y: number, size: number, petal: string, middle: string) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${many(8, (i) => `<ellipse cy="-46" rx="20" ry="36" transform="rotate(${i * 45})" fill="${petal}"/>`)}<circle r="24" fill="${middle}"/></g>`;

// 08:00 the bride
{
  const border = (y: number, a: string, b: string) => `${rect(0, y, W, 66, a)}${many(25, (i) => `<path d="M${i * 100} ${y + 33} l50 -28 l50 28 l-50 28z" fill="${b}"/>`)}`;
  add('the-bride/bus', W, H, `${rect(0, 0, W, H, '#e0307c')}${border(0, '#f0c04c', '#1f6d72')}${border(650, '#1f6d72', '#f0c04c')}${border(1284, '#f0c04c', '#c2402c')}${many(4, (i) => { const x = 90 + i * 590; return `${rect(x, 130, 480, 440, '#f7ecd0', 'rx="40"')}${rect(x + 24, 154, 432, 392, '#1c3a3c', 'rx="26"')}<path d="M${x + 40} 520 L${x + 260} 170 h90 L${x + 130} 520z" fill="#fff" opacity=".12"/>${many(7, (k) => `<circle cx="${x + 54 + k * 62}" cy="600" r="18" fill="${k % 2 ? '#f0c04c' : '#2f8f95'}"/>`)}`; })}${many(5, (i) => flower(240 + i * 480, 1000, 2.6, i % 2 ? '#f0c04c' : '#f7ecd0', '#c2402c'))}${many(4, (i) => flower(480 + i * 480, 860, 1.2, '#2f8f95', '#f0c04c') + flower(480 + i * 480, 1140, 1.2, '#2f8f95', '#f0c04c'))}${tag(W, H, 'THE BRIDE')}`);
  // Three streets that repeat without a seam, and the bus window in front of them.
  add('the-bride/far', 1800, 900, `<defs>${vertical('g', [[0, '#8fc6c9'], [0.6, '#f0ddb0'], [1, '#f4e3bd']])}</defs><rect width="1800" height="900" fill="url(#g)"/>${many(9, (i) => { const h = [300, 210, 380, 250, 330, 190, 410, 270, 230][i]!; const x = i * 200; return `${rect(x, 760 - h, 200, h + 140, ['#c9b48a', '#bfa67c', '#d3bf95'][i % 3]!)}${many(3, (c) => many(Math.floor(h / 70), (r) => rect(x + 26 + c * 56, 784 - h + r * 66, 32, 36, '#8f7f63')))}${i % 2 ? tank(x + 60, 760 - h, '#5f8d92') : dish(x + 130, 760 - h, '#a8956f')}`; })}`, 74);
  add('the-bride/middle', 2400, 620, `${many(6, (i) => { const x = i * 400; const c = ['#2f8f95', '#c2402c', '#dda23a', '#7d62b3', '#1f6d72', '#b85a34'][i]!; return `${rect(x, 60 + (i % 3) * 34, 400, 600, ['#e3cfa3', '#d6b98a', '#ead9b4'][i % 3]!)}${many(3, (k) => `${rect(x + 40 + k * 118, 120 + (i % 3) * 20, 74, 88, '#6d5a45')}${rect(x + 34 + k * 118, 208 + (i % 3) * 20, 86, 10, '#a68f68')}`)}${rect(x + 20, 256, 360, 54, c, 'rx="6"')}${many(6, (k) => rect(x + 44 + k * 54, 274, 34, 18, '#fff3d6', 'rx="4"'))}<path d="M${x + 20} 326 h360 l20 60 H${x}z" fill="${c}"/>${many(5, (k) => `<path d="M${x + 38 + k * 76} 326 h38 l${2 + k * 2} 60 h-40z" fill="#fff3d6" opacity=".75"/>`)}${rect(x + 40, 386, 320, 234, '#3a2b20')}${many(4, (k) => rect(x + 60 + k * 74, 430 + (k % 2) * 30, 54, 190, ['#dda23a', '#c2402c', '#5f8d92', '#e9d7ad'][(k + i) % 4]!, 'rx="6"'))}`; })}`, 80);
  add('the-bride/near', 3000, 700, `${rect(0, 640, 3000, 60, '#a8906a')}${many(3, (i) => `${rect(180 + i * 1000, 0, 22, 660, '#4b3b2c')}<path d="M${180 + i * 1000} 40 q500 110 1000 0 M${180 + i * 1000} 70 q500 130 1000 0" stroke="#4b3b2c" stroke-width="7" fill="none"/><path d="M${-820 + i * 1000} 40 q500 110 1000 0 M${-820 + i * 1000} 70 q500 130 1000 0" stroke="#4b3b2c" stroke-width="7" fill="none"/>`)}${figure(520, 660, 1.25, '#f3ead2')}${figure(660, 664, 1.1, '#c2402c')}<g transform="translate(1340 400)"><path d="M0 230 V90 Q10 10 100 0 H330 Q390 6 410 90 L440 230z" fill="#1f6d72"/><path d="M0 60 Q20 0 100 -6 H330 Q380 0 398 60z" fill="#dda23a"/><path d="M60 80 h130 v90 h-130z M220 80 h130 l24 90 h-154z" fill="#22363a"/><circle cx="90" cy="236" r="38" fill="#1b1512"/><circle cx="360" cy="236" r="38" fill="#1b1512"/><circle cx="90" cy="236" r="16" fill="#cbbd9d"/><circle cx="360" cy="236" r="16" fill="#cbbd9d"/></g>${figure(2060, 662, 1.3, '#7fa3a0')}${many(3, (i) => rect(2360 + i * 120, 560 - (i % 2) * 50, 110, 110 + (i % 2) * 50, ['#8a5a36', '#a06a3e', '#744a2c'][i]!))}${figure(2800, 664, 1.15, '#40576b')}`, 80);
  add('the-bride/frame', W, H, `<path fill-rule="evenodd" d="M0 0 H${W} V${H} H0z M230 110 H1340 Q1400 110 1400 170 V770 Q1400 830 1340 830 H230 Q170 830 170 770 V170 Q170 110 230 110z M1540 110 H2170 Q2230 110 2230 170 V770 Q2230 830 2170 830 H1540 Q1480 830 1480 770 V170 Q1480 110 1540 110z" fill="#6a1f4d"/>${[[170, 110, 1230], [1480, 110, 750]].map(([x, y, w]) => `${rect(x!, y!, w!, 720, 'none', 'rx="60" stroke="#f0c04c" stroke-width="16"')}${rect(x! + 14, y! + 14, w! - 28, 692, 'none', 'rx="48" stroke="#2f8f95" stroke-width="8"')}${many(Math.floor((w! - 80) / 46), (i) => `<path d="M${x! + 58 + i * 46} ${y! + 18} v${34 + (i % 2) * 22}" stroke="#f0c04c" stroke-width="5"/><circle cx="${x! + 58 + i * 46}" cy="${y! + 60 + (i % 2) * 22}" r="10" fill="${['#e0307c', '#f7ecd0', '#2f8f95'][i % 3]}"/>`)}`).join('')}${many(26, (i) => `<circle cx="${50 + i * 94}" cy="52" r="20" fill="${i % 2 ? '#f0c04c' : '#e0307c'}"/><circle cx="${50 + i * 94}" cy="52" r="8" fill="#f7ecd0"/>`)}${rect(0, 868, W, 30, '#f0c04c')}${rect(0, 898, W, 12, '#2f8f95')}${many(12, (i) => flower(100 + i * 200, 1010, 0.9, i % 2 ? '#2f8f95' : '#f0c04c', '#e0307c'))}${rect(0, 1110, W, 240, '#4d1538')}${tag(W, H, 'THE BRIDE')}`, 80);
}

// 11:00 white heat
add('white-heat/street', W, H, `<defs>${vertical('g', [[0, '#f4efe0'], [0.45, '#fffdf6'], [1, '#efe5cd']])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/>${rect(0, 210, 620, 430, '#e9dcbd')}${rect(620, 320, 460, 320, '#efe4c9')}${rect(1080, 260, 420, 380, '#e6d8b6')}${rect(1500, 170, 900, 470, '#ecdfc0')}${many(10, (i) => rect(90 + i * 240, 390, 90, 120, '#d3c39c'))}${rect(0, 636, W, 714, '#f7efdc')}<g fill="#8f7a55"><path d="M320 616 h280 l-22 110 h-236z"/><path d="M372 616 q88 -70 176 0z" fill="#c98b3f"/><circle cx="372" cy="734" r="34"/><circle cx="548" cy="734" r="34"/></g><g fill="#a07f4e">${rect(910, 740, 202, 22, '#c9a86f')}${rect(910, 726, 12, 76, '#a07f4e')}${rect(1100, 726, 12, 76, '#a07f4e')}</g>${rect(1224, 300, 16, 442, '#8f7a55')}<path d="M1232 300 q4 -26 60 -26 h40 v16 h-40 q-40 0 -44 24z" fill="#8f7a55"/><path d="M1560 474 h562 l40 96 h-642z" fill="#c9704a"/>${many(6, (i) => `<path d="M${1600 + i * 90} 474 h44 l8 96 h-60z" fill="#f3e6cb"/>`)}${rect(1576, 570, 530, 190, '#6d5c44')}${figure(1880, 740, 0.78, shirts['chai-maker'])}${rect(1576, 690, 530, 70, '#a58d63')}${kettle(1700, 690, 0.42)}${tag(W, H, 'WHITE HEAT').replace('#fff', '#000')}`);

// 16:30 tape ball
add('tape-ball/street', W, H, `<defs>${vertical('g', [[0, '#f3d79a'], [1, '#f9e9c4']])}</defs><rect width="${W}" height="${H}" fill="url(#g)"/><path d="M0 200 L760 480 V900 L0 1240z" fill="#d9a566"/><path d="M${W} 160 L1640 480 V900 L${W} 1260z" fill="#c98f58"/>${rect(760, 480, 880, 420, '#f7e4b8')}<path d="M760 900 h880 L${W} 1260 V${H} H0 V1240z" fill="#e9cd97"/>${many(5, (i) => `<path d="M${90 + i * 130} ${330 + i * 42} l80 28 v${150 - i * 18} l-80 -20z" fill="#8a5a36"/><path d="M${W - 90 - i * 140} ${320 + i * 44} l-86 30 v${150 - i * 18} l86 -22z" fill="#7d4f33"/>`)}${rect(1140, 830, 120, 96, '#a3372a')}${many(3, (i) => rect(1140, 850 + i * 26, 120, 6, '#6f2219'))}${figure(1010, 1000, 0.9, '#f7ecd0')}${figure(1430, 930, 0.62, '#2f6d63')}${figure(1760, 1130, 1.15, '#40576b')}<path d="M1056 860 l70 90" stroke="#7a4d22" stroke-width="20"/>${tag(W, H, 'TAPE BALL').replace('#fff', '#000')}`);

// 18:20 Sea View
function beach(day: boolean) {
  const dark = day ? '#6b4030' : '#0b1a22';
  const camel = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${dark}"><path d="M-130 -110 Q-70 -210 -10 -120 Q60 -200 110 -110 L120 -60 H-130z"/><path d="M104 -112 Q150 -120 160 -210 L214 -206 L210 -184 L180 -180 Q180 -90 112 -66z"/><path d="M-120 -70 h16 v170 h-14z M-88 -70 h16 v170 h-14z M80 -70 h16 v170 h-14z M108 -70 h16 v170 h-14z"/><rect x="-40" y="-176" width="70" height="60" fill="${day ? '#c2402c' : '#3a1f2a'}"/></g>`;
  const folk = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${dark}"><path d="M-34 0 q-8 -170 34 -170 q42 0 34 170z"/><circle cy="-196" r="24"/></g>`;
  return `<defs>${vertical('s', day ? [[0, '#e9b27a'], [0.35, '#ffcf86'], [0.6, '#fff0c4']] : [[0, '#0b1226'], [0.35, '#3a2350'], [0.6, '#a14a5b']])}${vertical('w', day ? [[0, '#ffdf9a'], [1, '#d9a56a']] : [[0, '#7a3c58'], [1, '#0c1a26']])}${glow('l', day ? '#fffbe6' : '#e07a5a')}</defs><rect width="${W}" height="${H}" fill="url(#s)"/><circle cx="1180" cy="${day ? 560 : 800}" r="640" fill="url(#l)"/>${day ? '<circle cx="1180" cy="600" r="104" fill="#fffdf0"/>' : ''}<rect y="800" width="${W}" height="250" fill="url(#w)"/>${many(12, (i) => rect(1030 + ((i * 47) % 90), 812 + i * 19, 230 - i * 8, 6, day ? '#fffdf0' : '#f0a07a', 'opacity=".6"'))}<path d="M0 1010 Q700 960 1300 1020 T${W} 1000 V${H} H0z" fill="${day ? '#e0b47c' : '#17202a'}"/>${camel(700, 1010, 1.1)}${camel(1010, 990, 0.8)}${[[1340, 1040, 0.8], [1400, 1046, 0.9], [1450, 1050, 0.5], [1720, 1070, 1.05], [1800, 1076, 1.1], [320, 1080, 1.1], [390, 1084, 0.65], [2080, 1040, 0.8]].map(([x, y, s]) => folk(x!, y!, s!)).join('')}${tag(W, H, day ? 'SEA VIEW DAY' : 'SEA VIEW NIGHT')}`;
}
add('sea-view/day', W, H, beach(true));
add('sea-view/night', W, H, beach(false));

const pan = (w: number, h: number, seed: number) => {
  const r = random(seed);
  const R = Math.min(w, h) * 0.44;
  return `<defs>${glow('l', '#ffb552')}</defs><rect width="${w}" height="${h}" fill="#120804"/><circle cx="${w / 2}" cy="${h / 2}" r="${R * 1.9}" fill="url(#l)" opacity=".55"/><circle cx="${w / 2}" cy="${h / 2}" r="${R}" fill="#1b1512"/><circle cx="${w / 2}" cy="${h / 2}" r="${R * 0.88}" fill="#8f2f12"/>${many(70, () => { const a = r() * 6.28, q = Math.sqrt(r()) * R * 0.76; return `<ellipse cx="${w / 2 + Math.cos(a) * q}" cy="${h / 2 + Math.sin(a) * q}" rx="${R * (0.07 + r() * 0.07)}" ry="${R * 0.07}" transform="rotate(${r() * 180} ${w / 2 + Math.cos(a) * q} ${h / 2 + Math.sin(a) * q})" fill="${['#6b2410', '#a8431a', '#c9602a', '#7d2d12'][Math.floor(r() * 4)]}"/>`; })}${many(16, () => { const a = r() * 6.28, q = r() * R * 0.7, x = w / 2 + Math.cos(a) * q, y = h / 2 + Math.sin(a) * q; return `<path d="M${x} ${y} q${R * 0.14} ${-R * 0.1} ${R * 0.28} ${R * 0.02}" stroke="#4f9a3a" stroke-width="${R * 0.05}" stroke-linecap="round" fill="none"/>`; })}`;
};
// 21:00 Burns Road
add('burns-road/05', 1600, 1200, pan(1600, 1200, 21) + tag(1600, 1200, 'BURNS ROAD 05'));
{
  const r = random(2100);
  const small = (body: string, name: string, warm = 0.6): [number, number, string] => [800, 600, `<defs>${glow('l', '#ffb552')}</defs><rect width="800" height="600" fill="#160a04"/><circle cx="400" cy="260" r="520" fill="url(#l)" opacity="${warm}"/>${body}${tag(800, 600, name)}`];
  const bowl = (x: number, y: number, size: number, fill: string, top: string) => `<g transform="translate(${x} ${y}) scale(${size})"><ellipse cy="0" rx="200" ry="150" fill="#d8c7a4"/><ellipse cy="-8" rx="176" ry="128" fill="${fill}"/>${top}</g>`;
  add('burns-road/01', ...small(`${many(46, () => `<circle cx="${r() * 800}" cy="${330 + r() * 260}" r="${16 + r() * 26}" fill="${['#ff6a1f', '#d23c0d', '#5a1a08', '#2a0f07'][Math.floor(r() * 4)]}"/>`)}${many(5, (i) => `<path d="M${120 + i * 140} 40 V580" stroke="#cfc6b4" stroke-width="7"/>${many(5, (k) => rect(82 + i * 140, 90 + k * 84, 76, 70, ['#a8431a', '#7d2d12', '#c9602a'][(i + k) % 3]!, 'rx="24"'))}`)}`, 'BURNS ROAD 01', 0.4));
  add('burns-road/02', ...small(`<path d="M120 470 Q400 600 690 470 L650 330 Q400 260 150 330z" fill="#a3372a"/>${many(6, (i) => `<ellipse cx="${400 + (i % 2) * 24 - 12}" cy="${430 - i * 42}" rx="236" ry="92" fill="${i % 2 ? '#e9bf7c' : '#f2cf92'}"/>`)}${many(16, () => { const a = r() * 6.28, q = Math.sqrt(r()); return `<ellipse cx="${400 + Math.cos(a) * 200 * q}" cy="${220 + Math.sin(a) * 70 * q}" rx="${10 + r() * 16}" ry="${6 + r() * 8}" fill="#9a5a24" opacity=".75"/>`; })}`, 'BURNS ROAD 02'));
  add('burns-road/03', ...small(bowl(400, 310, 1.4, '#7a2c0e', `${many(9, () => `<ellipse cx="${(r() - 0.5) * 220}" cy="${(r() - 0.5) * 140}" rx="42" ry="28" fill="#54200c"/>`)}${many(16, () => { const x = (r() - 0.5) * 180, y = (r() - 0.5) * 110; return `<path d="M${x} ${y} l${20 + r() * 26} ${-18 + r() * 30}" stroke="${r() > 0.5 ? '#f0dca0' : '#4f9a3a'}" stroke-width="7" stroke-linecap="round"/>`; })}`), 'BURNS ROAD 03'));
  add('burns-road/04', ...small(`<ellipse cx="400" cy="500" rx="330" ry="50" fill="#2f6d63"/><path d="M170 300 Q180 110 400 104 Q620 110 630 300z" fill="#d18f45"/><path d="M210 250 Q240 150 380 136" stroke="#f0c383" stroke-width="16" fill="none" stroke-linecap="round"/>${rect(156, 300, 488, 34, '#6aa84a', 'rx="17"')}${rect(170, 330, 460, 26, '#f3e3a8', 'rx="13"')}${rect(160, 354, 480, 56, '#7d3a18', 'rx="26"')}${rect(170, 406, 460, 22, '#c2402c', 'rx="11"')}<path d="M170 428 H630 Q626 498 560 500 H240 Q174 498 170 428z" fill="#c9843b"/>`, 'BURNS ROAD 04'));
  add('burns-road/06', ...small([[250, 380], [550, 380], [400, 230]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-118 0 L-84 170 H84 L118 0z" fill="#a4532c"/><ellipse rx="120" ry="58" fill="#c0683a"/><ellipse cy="-4" rx="102" ry="46" fill="#f6ead0"/>${many(14, () => `<ellipse cx="${(r() - 0.5) * 140}" cy="${-4 + (r() - 0.5) * 54}" rx="9" ry="5" transform="rotate(${r() * 40})" fill="#7fae4a"/>`)}</g>`).reverse().join(''), 'BURNS ROAD 06'));
  add('burns-road/07', ...small(`${figure(400, 640, 1.75, shirts['grill-cook'], `<path d="M-32 -262 q32 -18 64 0 l-2 -14 q-30 -26 -60 0z" fill="#17282a"/>`)}${rect(0, 470, 800, 130, '#2a1810')}${many(22, (i) => `<circle cx="${20 + i * 37}" cy="${484 + (i % 3) * 8}" r="16" fill="${i % 2 ? '#ff6a1f' : '#8f2f12'}"/>`)}${many(4, (i) => `<path d="M${140 + i * 170} 470 q-60 -120 10 -210 q60 -90 0 -240" stroke="#f3dfc0" stroke-width="${46 - i * 5}" stroke-linecap="round" fill="none" opacity=".13"/>`)}`, 'BURNS ROAD 07', 0.8));
  add('burns-road/08', ...small(`${many(4, (k) => `<path d="M-20 ${70 + k * 70} q420 ${120 - k * 20} 840 ${-20 + k * 10}" stroke="#4a2c16" stroke-width="5" fill="none"/>${many(13, (i) => { const t = (i + 0.5) / 13; return `<circle cx="${-20 + t * 840}" cy="${70 + k * 70 + 2 * t * (1 - t) * (120 - k * 20) + t * t * (-20 + k * 10) + 12}" r="${13 - k * 2}" fill="#ffe3ac"/>`; })}`)}${many(11, (i) => figure(30 + i * 76, 640 + (i % 3) * 26, 0.72 + (i % 2) * 0.12, ['#40576b', '#8c3b2a', '#2f6d63', '#b98a35', '#d9d0bd'][i % 5]!))}`, 'BURNS ROAD 08', 0.5));
  add('burns-road/09', ...small(`${rect(0, 480, 800, 120, '#5c3a1c')}${many(4, (i) => `<g transform="translate(${130 + i * 180} 490)"><path d="M-66 -300 H66 L52 0 H-52z" fill="#eef5e4" opacity=".3"/><path d="M-62 -250 H62 L50 -6 H-50z" fill="#b7c95a"/><ellipse cy="-250" rx="62" ry="14" fill="#dfe9a0"/><path d="M-40 -230 L-32 -40" stroke="#f3f8d4" stroke-width="9" stroke-linecap="round" opacity=".7"/></g>`)}`, 'BURNS ROAD 09'));
}

// 01:00 the four
const looks: Record<string, { shirt: string; back: [string, string]; extra: string }> = {
  fisher: { shirt: shirts.fisher, back: ['#12454a', '#061a1d'], extra: `<path d="M648 470 a152 128 0 0 1 304 0z" fill="#f3ead2"/><path d="M668 590 q132 200 264 0 q-6 190 -132 190 q-126 0 -132 -190z" fill="#d5cec0"/>` },
  'chai-maker': { shirt: shirts['chai-maker'], back: ['#5a3416', '#1d0f06'], extra: `<path d="M648 500 a152 160 0 0 1 304 0 q-152 -80 -304 0z" fill="${hair}"/><path d="M738 640 q62 -34 124 0 q-62 22 -124 0z" fill="${hair}"/><path d="M640 960 l40 -120 h240 l40 120 v240 h-320z" fill="#f3ead2"/>` },
  'bus-driver': { shirt: shirts['bus-driver'], back: ['#3b2c55', '#120d1d'], extra: `<path d="M648 490 a152 160 0 0 1 304 0 q-60 -60 -152 -56 t-152 56z" fill="#3a332e"/><path d="M716 640 q84 -50 168 0 q-20 40 -84 14 q-64 26 -84 -14z" fill="#3a332e"/>` },
  'grill-cook': { shirt: shirts['grill-cook'], back: ['#5c1f10', '#170703'], extra: `<path d="M640 480 q160 -70 320 0 l-8 -46 q-152 -120 -304 0z" fill="#17282a"/><path d="M676 600 q124 170 248 0 q0 160 -124 160 q-124 0 -124 -160z" fill="${hair}"/>` },
};
for (const person of people) {
  const { shirt, back, extra } = looks[person.slug]!;
  add(`people/${person.slug}`, 1600, 1200, `<defs>${vertical('g', [[0, back[0]], [1, back[1]]])}${glow('l', '#ffb552')}</defs><rect width="1600" height="1200" fill="url(#g)"/><circle cx="1080" cy="300" r="640" fill="url(#l)" opacity=".5"/><path d="M400 1200 q0 -400 400 -400 q400 0 400 400z" fill="${shirt}"/><rect x="730" y="660" width="140" height="190" rx="60" fill="#7a4f33"/><ellipse cx="800" cy="540" rx="150" ry="180" fill="${skin}"/>${extra}${tag(1600, 1200, person.name.toUpperCase())}`);
}
const small = (body: string, top: string, bottom: string) => `<defs>${vertical('g', [[0, top], [1, bottom]])}${glow('l', '#ffb552')}</defs><rect width="1200" height="900" fill="url(#g)"/>${body}`;
const details: Record<string, string[]> = {
  fisher: [
    small(`<circle cx="600" cy="300" r="500" fill="url(#l)" opacity=".5"/>${boat(330, 520, 1.1, '#123c40', '#f0c04c')}${boat(860, 640, 1.5, '#5b2a22', '#f3ead2')}`, '#12454a', '#061a1d'),
    small(`<path d="M0 220 H1200" stroke="#a87440" stroke-width="26"/>${many(30, (i) => `<path d="M${i * 46 - 60} 226 Q${i * 46 + 30} 560 ${i * 46 - 30} 900 M${i * 46 - 60} 900 Q${i * 46 + 40} 560 ${i * 46} 226" stroke="#3f9a72" stroke-width="4" fill="none"/>`)}`, '#2a5a56', '#0a2629'),
    small(`${many(26, (i) => fish(120 + (i % 7) * 160, 160 + Math.floor(i / 7) * 180, 1.15, (i * 47) % 60 - 30))}`, '#5a3b20', '#2b1a0d'),
  ],
  'chai-maker': [
    small(`<circle cx="600" cy="420" r="520" fill="url(#l)" opacity=".6"/>${kettle(580, 700, 2.1)}${many(12, (i) => `<path d="M${390 + i * 32} 800 q16 -90 32 0z" fill="#8fd0ff"/>`)}`, '#4a2a12', '#170b04'),
    small(`${rect(0, 640, 1200, 260, '#4a2c14')}${many(6, (i) => glass(150 + i * 180, 660, 2.6))}`, '#5a3416', '#1d0f06'),
    small(`<circle cx="600" cy="450" r="390" fill="#efe4cc"/><circle cx="600" cy="450" r="330" fill="#c07a35"/><circle cx="600" cy="450" r="270" fill="#cf8b45"/><path d="M420 380 q180 -130 330 20" stroke="#ecc38c" stroke-width="18" fill="none"/>`, '#3b210f', '#1d0f06'),
    small(`${rect(140, 470, 920, 60, '#7a4d22')}${rect(200, 530, 40, 260, '#5c3a1c')}${rect(960, 530, 40, 260, '#5c3a1c')}${glass(480, 470, 1.6)}${glass(620, 470, 1.6)}<circle cx="900" cy="140" r="380" fill="url(#l)" opacity=".7"/>`, '#26403f', '#0a1c1d'),
  ],
  'bus-driver': [
    small(`${rect(0, 0, 1200, 900, '#e0307c')}${rect(800, 0, 400, 900, '#1f6d72')}${rect(780, 0, 28, 900, '#f0c04c')}${flower(400, 450, 4.4, '#f0c04c', '#c2402c')}${flower(130, 180, 1.4, '#f7ecd0', '#1f6d72')}${flower(670, 740, 1.4, '#f7ecd0', '#1f6d72')}`, '#000', '#000'),
    small(`<path d="M0 520 h1200 v380 H0z" fill="#8c7a5e"/><path d="M560 520 h80 l360 380 H200z" fill="#5f564a"/>${many(4, (i) => rect(590 - i * 6, 560 + i * 80, 20 + i * 12, 44, '#f3ead2'))}${rect(0, 0, 1200, 70, '#e0307c')}${rect(0, 800, 1200, 100, '#231a2e')}<path d="M330 900 a270 200 0 0 1 540 0" stroke="#0e0a13" stroke-width="40" fill="none"/>`, '#f3d79a', '#f9e9c4'),
    small(`${rect(420, 60, 360, 130, '#2a2036', 'rx="40"')}${many(5, (i) => many(9, (k) => `<circle cx="${480 + i * 60 + Math.sin(k * 0.5) * 24}" cy="${230 + k * 62}" r="${22 - k}" fill="${['#f0c04c', '#2f8f95', '#c2402c', '#f7ecd0'][(i + k) % 4]}"/>`))}`, '#e9c58a', '#9c7f62'),
  ],
  'grill-cook': [
    small(`${many(60, (i) => `<circle cx="${(i * 197) % 1200}" cy="${560 + ((i * 83) % 330)}" r="${34 + (i % 4) * 9}" fill="${['#ff7a2a', '#c93a12', '#5c1a0a', '#ffb04a'][i % 4]}"/>`)}${many(6, (i) => `<path d="M${120 + i * 190} 160 V900" stroke="#b9b1a5" stroke-width="10"/>${many(5, (k) => rect(76 + i * 190, 230 + k * 118, 90, 100, k % 2 ? '#7d2d12' : '#a8431a', 'rx="26"'))}`)}`, '#2a0d05', '#120502'),
    small(`<circle cx="600" cy="200" r="600" fill="url(#l)" opacity=".5"/>${many(7, (i) => `<ellipse cx="${600 + (i % 2 ? 16 : -12)}" cy="${760 - i * 70}" rx="370" ry="92" fill="${i % 2 ? '#d9a566' : '#c98f4c'}"/><ellipse cx="${480 + i * 30}" cy="${745 - i * 70}" rx="60" ry="14" fill="#8a5426"/>`)}`, '#3a1a0a', '#160803'),
    small(`<circle cx="600" cy="150" r="520" fill="url(#l)"/><path d="M545 90 h110 l-20 44 h-70z" fill="#ffe3ac"/>${many(9, (i) => `<ellipse cx="${300 + ((i * 137) % 600)}" cy="${380 + i * 50}" rx="${230 - i * 8}" ry="${70 + i * 5}" fill="#e9d5bd" opacity=".09"/>`)}`, '#1d0d06', '#0a0402'),
  ],
};
for (const [slug, bodies] of Object.entries(details)) bodies.forEach((body, i) => add(`people/${slug}-${i + 1}`, 1200, 900, body + tag(1200, 900, `${slug.toUpperCase()} ${i + 1}`)));
