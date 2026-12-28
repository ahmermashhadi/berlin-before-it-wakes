import type { WindowBox } from '../types.ts';

/** The upper floors across the street: small windows in the roofs, large ones below. In percent of the picture. */
export const houses = [
  { left: 0, width: 31, top: 47, columns: [3, 10.5, 18, 25.5] },
  { left: 31, width: 36, top: 52, columns: [34, 41, 48, 55, 62] },
  { left: 67, width: 33, top: 45, columns: [70, 77.5, 85, 92.5] },
];

export const windows: WindowBox[] = houses.flatMap(({ top, columns }) => [
  ...columns.map((left): WindowBox => [left, top + 5, 2.6, 7.5]),
  ...columns.map((left): WindowBox => [left - 0.2, top + 22.5, 3, 12]),
]);
