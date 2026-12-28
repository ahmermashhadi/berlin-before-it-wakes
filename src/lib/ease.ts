import { clamp } from './clock.ts';

/** How far `progress` has come on the way between two shares of a chapter, from 0 to 1. */
export const between = (progress: number, from: number, to: number): number => clamp((progress - from) / (to - from));

/** Starts and stops gently. */
export const smooth = (share: number): number => share * share * (3 - 2 * share);
