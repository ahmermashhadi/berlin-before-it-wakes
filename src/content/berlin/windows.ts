import type { WindowBox } from '../types.ts';

const columns = [6, 13, 20, 30.5, 37.5, 44.5, 55.5, 62.5, 69.5, 80, 87, 94];
const rows = [36, 49, 62];

export const windows: WindowBox[] = rows.flatMap((top) => columns.map((left): WindowBox => [left - 1.6, top, 3.2, 8]));
