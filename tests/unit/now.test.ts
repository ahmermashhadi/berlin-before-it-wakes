import { expect, test } from 'vitest';
import { minuteNow } from '../../src/lib/now.ts';

test('finds the minute of the story, from 04:45 to 04:44', () => {
  const at = (iso: string) => minuteNow(new Date(iso), 'Asia/Karachi', 285);
  expect(at('2027-04-01T09:20:00Z')).toBe(860); // 14:20
  expect(at('2027-03-31T23:45:00Z')).toBe(285); // 04:45
  expect(at('2027-03-31T23:44:00Z')).toBe(1724); // 04:44, the end of the day
  expect(at('2027-03-31T19:00:00Z')).toBe(1440); // midnight
});
