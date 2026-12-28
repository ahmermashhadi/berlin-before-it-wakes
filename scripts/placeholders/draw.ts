// Helpers shared by the placeholder pictures of all cities.
export type Job = { file: string; width: number; height: number; body: string; quality?: number };
export const jobs: Job[] = [];
export const add = (file: string, width: number, height: number, body: string, quality = 72) =>
  jobs.push({ file, width, height, body, quality });

export function random(seed: number) {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
export const tag = (w: number, h: number, text: string) =>
  `<text x="${w - 24}" y="${h - 24}" text-anchor="end" font-family="Helvetica" font-size="${Math.round(w / 90)}" fill="#fff" fill-opacity=".38">PLACEHOLDER ${text}</text>`;
export const vertical = (id: string, stops: [number, string][]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const glow = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".9"/><stop offset=".35" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

export const W = 2400;
export const H = 1350;

/** The layers of a street as a story shows them first: the nearer, the lower. See src/lib/parallax.ts. */
export const asOpened = (layers: string[]) => layers.map((layer, i) => `<g transform="translate(0 ${[0, 0.3, 0.6, 1][i]! * (6 / 116) * H})">${layer}</g>`).join('');
