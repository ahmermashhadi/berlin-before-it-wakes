import type { WindowBox } from '../types.ts';

/** Low houses on both sides of a lane. Columns and rows in percent of the picture. */
export const houses = [
  { left: 0, width: 17, top: 18, columns: [2.5, 9.5], rows: [26, 42, 58] },
  { left: 17, width: 16, top: 34, columns: [19, 26], rows: [42, 58] },
  { left: 33, width: 13, top: 27, columns: [35, 40.5], rows: [35, 50, 64] },
  { left: 60, width: 15, top: 32, columns: [62, 68.5], rows: [40, 56] },
  { left: 75, width: 12, top: 40, columns: [77, 82], rows: [48, 62] },
  { left: 87, width: 13, top: 20, columns: [88.8, 94.5], rows: [28, 44, 60] },
];

export const windows: WindowBox[] = houses.flatMap(({ columns, rows }) => rows.flatMap((top) => columns.map((left): WindowBox => [left, top, 4.6, 7])));
