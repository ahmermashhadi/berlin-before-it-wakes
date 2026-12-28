type Point = { x: number; y: number };

export const CARP = 7;
/** Everything is measured in tubs: the middle is 0 0, the wall is 1 away. */
const REACH = 0.55;
/** Their middle never comes closer to the wall. */
const EDGE = 0.8;

/** Where a carp is after so many turns of the tub, and where its head points, in degrees. */
export function carpAt(i: number, turn: number): Point & { heading: number } {
  const way = i % 3 === 2 ? -1 : 1;
  const place = (at: number): Point => {
    const angle = way * (at * (0.8 + ((i * 3) % 5) * 0.09) + 0) * Math.PI * 2 + (i * Math.PI * 2) / CARP;
    const far = 0.5 + ((i * 2) % CARP) * 0.035 + Math.sin(at * 5 + i) * 0.05;
    return { x: Math.cos(angle) * far, y: Math.sin(angle) * far };
  };
  const [here, next] = [place(turn), place(turn + 0.002)];
  return { ...here, heading: (Math.atan2(next.y - here.y, next.x - here.x) * 180) / Math.PI };
}

/** How far a carp moves away from a hand in the water. Never out of the tub. */
export function flee(carp: Point, hand: Point): Point {
  const [dx, dy] = [carp.x - hand.x, carp.y - hand.y];
  const away = Math.hypot(dx, dy);
  if (away >= REACH) return { x: 0, y: 0 };
  const push = (REACH - away) / Math.max(away, 0.02);
  const to = { x: carp.x + dx * push, y: carp.y + dy * push };
  const far = Math.max(1, Math.hypot(to.x, to.y) / EDGE);
  return { x: to.x / far - carp.x, y: to.y / far - carp.y };
}
