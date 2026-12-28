import type { Place } from '../content/types.ts';
import { clamp } from './clock.ts';

const RADIANS = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * RADIANS);
const cos = (degrees: number) => Math.cos(degrees * RADIANS);

/** Height of the sun above the horizon, in degrees. The almanac's short formula, right to a small part of a degree. */
export function sunHeight(date: Date, { latitude, longitude }: Place): number {
  const days = date.getTime() / 86_400_000 - 10_957.5; // Since noon on 1 January 2000.
  const anomaly = 357.529 + 0.98560028 * days;
  const along = 280.459 + 0.98564736 * days + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly);
  const tilt = 23.439;
  const declination = Math.asin(sin(tilt) * sin(along)) / RADIANS;
  const ascension = Math.atan2(cos(tilt) * sin(along), cos(along)) / RADIANS;
  const hour = 280.4606 + 360.9856473 * days + longitude - ascension;
  return Math.asin(sin(latitude) * sin(declination) + cos(latitude) * cos(declination) * cos(hour)) / RADIANS;
}

/** 0 at night and 1 by day. Turns between them from the first gray to a low sun. */
export const dayIn = (date: Date, place: Place): number => clamp((sunHeight(date, place) + 6) / 9);
