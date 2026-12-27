export type Box = { x: number; y: number; width: number; height: number };

/** The transform, from the top left corner, that lays a full screen over the card. */
export const expandFrom = (card: Box, screen: Box): { x: number; y: number; scaleX: number; scaleY: number } => ({
  x: card.x - screen.x,
  y: card.y - screen.y,
  scaleX: card.width / screen.width,
  scaleY: card.height / screen.height,
});

/** Size at which a picture just covers a box. */
export function cover(picture: { width: number; height: number }, box: { width: number; height: number }) {
  const scale = Math.max(box.width / picture.width, box.height / picture.height);
  return { width: picture.width * scale, height: picture.height * scale };
}
