import type { WindowBox } from '../types.ts';

const columns = [4, 10.5, 17, 25.5, 32, 38.5, 44.5, 52.5, 58.5, 64.5, 73, 80, 87, 94];
const rows = [41, 52.5, 64];

export const windows: WindowBox[] = rows.flatMap((top) => columns.map((left): WindowBox => [left - 1.5, top, 3, 6.5]));
