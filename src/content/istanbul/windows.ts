import type { WindowBox } from '../types.ts';

/** The houses step down the hill, so each has rows of its own. Columns and tops in percent of the picture. */
export const houses = [
  { left: 0, width: 18, top: 13, columns: [3, 8, 13], rows: [22, 35, 48, 61] },
  { left: 18, width: 18, top: 21, columns: [21, 26, 31], rows: [30, 43, 56, 69] },
  { left: 36, width: 18, top: 31, columns: [39, 44, 49], rows: [40, 53, 66] },
  { left: 70, width: 15, top: 25, columns: [72.5, 79], rows: [34, 47, 60] },
  { left: 85, width: 15, top: 12, columns: [87.5, 94], rows: [21, 34, 47, 60] },
];

export const windows: WindowBox[] = houses.flatMap(({ columns, rows }) => rows.flatMap((top) => columns.map((left): WindowBox => [left, top, 2.6, 7.5])));
