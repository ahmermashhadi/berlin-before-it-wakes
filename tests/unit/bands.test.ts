import { expect, test } from 'vitest';
import { bandsFor, inView } from '../../src/lib/bands.ts';

test('bands share the screen evenly, and the chosen one is wider', () => {
  expect(bandsFor(2)).toEqual([{ at: 0, size: 0.5 }, { at: 0.5, size: 0.5 }]);
  for (const count of [1, 2, 3, 8])
    for (let active = -1; active < count; active++) {
      const bands = bandsFor(count, active);
      expect(bands[0]!.at).toBe(0);
      bands.forEach(({ at, size }, i) => expect(at + size).toBeCloseTo(bands[i + 1]?.at ?? 1));
      if (active >= 0 && count > 1) expect(bands[active]!.size).toBeGreaterThan(1 / count);
    }
});

test('an opened band takes exactly the part of the page that is on the screen', () => {
  expect(inView(800, 100, 640)).toEqual({ at: 0.125, size: 0.8 });
  expect(inView(640, 0, 640)).toEqual({ at: 0, size: 1 });
});
