import { berlin } from './berlin/index.ts';
import { istanbul } from './istanbul/index.ts';
import { karachi } from './karachi/index.ts';
import type { City } from './types.ts';

/** Every finished city. */
export const cities: City[] = [berlin, istanbul, karachi];
