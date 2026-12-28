/** What the scroll plays, as places on a keyboard of fourteen white keys. Two of the notes are wrong. */
const TUNE = [7, 8, 9, 11, 9, 8, 7, 4, 5, 6, 5, 4, 2, 0, 2, 4, 7, 9, 13, 12, 11, 9, 8, 7];
/** The tune lies between these shares of the chapter. */
const FROM = 0.04;
const TO = 0.96;
/** How much of its time a key is held down. The rest is the way to the next one. */
const HELD = 0.7;

/** The key that the scroll holds down, or null between two notes. */
export function keyAt(progress: number): number | null {
  const beat = ((progress - FROM) / (TO - FROM)) * TUNE.length;
  if (beat < 0 || beat >= TUNE.length || beat % 1 > HELD) return null;
  return TUNE[Math.floor(beat)]!;
}
