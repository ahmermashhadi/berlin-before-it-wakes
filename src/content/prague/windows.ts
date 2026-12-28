import type { WindowBox } from '../types.ts';

/** Gabled houses on both sides of a lane that climbs to the castle. In percent of the picture. */
export const houses = [
  { left: 0, width: 15, top: 24, columns: [2, 6.5, 11], rows: [30, 44, 58] },
  { left: 15, width: 14, top: 32, columns: [17, 21, 25], rows: [38, 51, 64] },
  { left: 29, width: 12, top: 40, columns: [31, 36.5], rows: [46, 58] },
  { left: 60, width: 12, top: 41, columns: [62, 67.5], rows: [47, 59] },
  { left: 72, width: 13, top: 31, columns: [73.8, 77.6, 81.4], rows: [37, 50, 63] },
  { left: 85, width: 15, top: 22, columns: [87, 91.5, 96], rows: [28, 42, 56] },
];

export const windows: WindowBox[] = houses.flatMap(({ columns, rows }) => rows.flatMap((top) => columns.map((left): WindowBox => [left, top, 2.2, 7.2])));
