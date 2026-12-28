import { berlin } from './berlin/index.ts';
import { istanbul } from './istanbul/index.ts';
import { karachi } from './karachi/index.ts';
import { paris } from './paris/index.ts';
import { prague } from './prague/index.ts';
import { tokyo } from './tokyo/index.ts';
import type { City } from './types.ts';

/** Every finished city. */
export const cities: City[] = [berlin, istanbul, karachi, tokyo, prague, paris];
