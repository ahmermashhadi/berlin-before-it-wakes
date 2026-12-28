import { clamp } from '../../lib/clock.ts';

export const STATUES = 4;
export const SLABS = 8;
/** Distances, where 1 is as far away as the pictures are drawn for. */
const FIRST = 1.9;
const BETWEEN = 1.5;
const SLAB = 0.7;
/** At the end the last statue stands right before the reader. */
const WAY = FIRST + (STATUES - 1) * BETWEEN - 1;

/** Things grow as they come closer, and fog hides what is far. Past the reader they are gone. */
const seenFrom = (distance: number) => {
  const size = distance > 0.3 ? 1 / distance : 0;
  return { size, shown: size ? clamp((size - 0.2) / 0.3) * (1 - clamp((size - 1.6) / 1)) : 0 };
};

export const statueAt = (i: number, progress: number) => seenFrom(FIRST + i * BETWEEN - progress * WAY);

/** The joints between the stones. They repeat, so a few are enough. */
export const slabAt = (i: number, progress: number) => {
  const all = SLABS * SLAB;
  return seenFrom(((((i * SLAB - progress * WAY) % all) + all) % all) + 0.3);
};
