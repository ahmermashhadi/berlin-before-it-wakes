import { berlin } from './berlin/index.ts';
import { karachi } from './karachi/index.ts';
import type { City } from './types.ts';

/** Every finished city, in the order the menus show them. */
export const cities: City[] = [berlin, karachi];

export const otherCities = (city: City): City[] => cities.filter((other) => other !== city);

/** The address of a city's story. */
export const homeOf = (city: City): string => city.path || '/';
