import { clamp } from './clock.ts';

const RADIANS = Math.PI / 180;
/** Karachi on 1 April. */
const LATITUDE = 24.86 * RADIANS;
const DECLINATION = 4.4 * RADIANS;
/** The sun is highest at 12:36. */
const HIGHEST = 756;

/** Length of a shadow, compared with the height of what casts it, and how far it leans, in degrees. */
export function shadowAt(minute: number): { length: number; lean: number } {
  const hour = (minute - HIGHEST) / 4; // The sky turns one degree in four minutes.
  const height = Math.asin(
    Math.sin(LATITUDE) * Math.sin(DECLINATION) + Math.cos(LATITUDE) * Math.cos(DECLINATION) * Math.cos(hour * RADIANS),
  );
  return { length: height > 0 ? Math.min(3, 1 / Math.tan(height)) : 3, lean: clamp(hour, -60, 60) };
}
