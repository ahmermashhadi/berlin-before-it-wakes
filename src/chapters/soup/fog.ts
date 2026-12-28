/** The cells whose middle lies within `reach` cells of a point. The point is given in shares of the window. */
export function cellsNear(x: number, y: number, columns: number, rows: number, reach: number): number[] {
  const near: number[] = [];
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++)
      if (Math.hypot(column + 0.5 - x * columns, row + 0.5 - y * rows) < reach) near.push(row * columns + column);
  return near;
}
