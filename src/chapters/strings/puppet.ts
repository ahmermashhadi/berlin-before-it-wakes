export type Point = { x: number; y: number };
/** A part that hangs from a point. 0 degrees is straight down, more is towards the right of the picture. */
type Limb = Point & { angle: number };

const THIGH = 62;
const SHIN = 68;
const TORSO = 118;
const UPPER = 54;
const FORE = 52;
const FLOOR = 130;

const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const end = ({ x, y, angle }: Limb, length: number): Point => ({ x: x + Math.sin((angle * Math.PI) / 180) * length, y: y + Math.cos((angle * Math.PI) / 180) * length });

/**
 * Where every part of the puppet is.
 * `up` is 0 for a heap on the floor and 1 for standing, `lean` goes from -1 (left) to 1 (right),
 * and `lift` is how high it raises the hand on that side, from 0 to 1.
 */
export function puppetAt(up: number, lean: number, lift: number) {
  const thighs = [-1, 1].map((side) => side * mix(82, 5, up));
  const shins = [-1, 1].map((side) => side * mix(75, 2, up));
  // The feet stay on the floor, and the hip is as high as the legs allow.
  const high = Math.cos((thighs[1]! * Math.PI) / 180) * THIGH + Math.cos((shins[1]! * Math.PI) / 180) * SHIN;
  const hip = { x: lean * 14 * up, y: FLOOR - high };
  const torso: Limb = { ...hip, angle: mix(72, 0, up) + lean * 9 * up };
  const neck = end({ ...hip, angle: 180 - torso.angle }, TORSO);
  const head: Limb = { ...neck, angle: mix(118, 0, up) + lean * 12 * up };

  const legs = thighs.map((angle, i) => {
    const thigh: Limb = { x: hip.x + (i ? 1 : -1) * 13, y: hip.y, angle };
    const knee = end(thigh, THIGH);
    const shin: Limb = { ...knee, angle: shins[i]! };
    return { thigh, knee, shin, foot: end(shin, SHIN) };
  });
  const arms = [-1, 1].map((side) => {
    const turn = (torso.angle * Math.PI) / 180;
    const [across, down] = [side * 27, 14];
    const raised = Math.max(0, side * lean) * lift * up;
    const upper: Limb = { x: neck.x + across * Math.cos(turn) - down * Math.sin(turn), y: neck.y + across * Math.sin(turn) + down * Math.cos(turn), angle: mix(side > 0 ? 64 : -30, side * 15, up) + side * raised * 126 };
    const elbow = end(upper, UPPER);
    const fore: Limb = { ...elbow, angle: mix(side > 0 ? 80 : 20, side * 7, up) + side * raised * 152 };
    return { upper, fore, hand: end(fore, FORE) };
  });
  return { torso, head, legs, arms, hands: arms.map(({ hand }) => hand), knees: legs.map(({ knee }) => knee), feet: legs.map(({ foot }) => foot) };
}
