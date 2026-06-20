import { at, COLUMNS, junction, PARK_BOUNDS, riverAt, ROWS } from "@passaggio/ride";

type Polygon = [x: number, y: number][];

const corner = (column: number, row: number) => junction(at(column, row));

/** City blocks: the space between four junctions, set back from the streets. */
export function blocks(): Polygon[] {
  const { left, right, top, bottom } = PARK_BOUNDS;
  const result: Polygon[] = [];
  for (let row = 0; row < ROWS - 1; row++) {
    for (let column = 0; column < COLUMNS - 1; column++) {
      if (column >= left && column < right && row >= top && row < bottom) continue;
      const corners = [corner(column, row), corner(column + 1, row), corner(column + 1, row + 1), corner(column, row + 1)];
      const wet = corners.map(({ x, y }) => x < riverAt(y));
      if (wet.some((side) => side !== wet[0])) continue;
      const centre = { x: 0, y: 0 };
      for (const { x, y } of corners) {
        centre.x += x / 4;
        centre.y += y / 4;
      }
      result.push(corners.map(({ x, y }) => [centre.x + (x - centre.x) * 0.76, centre.y + (y - centre.y) * 0.76]));
    }
  }
  return result;
}

/** The park, along the streets around it. */
export function park(): Polygon {
  const { left, right, top, bottom } = PARK_BOUNDS;
  const outline: Polygon = [];
  const add = (column: number, row: number) => {
    const { x, y } = corner(column, row);
    outline.push([x, y]);
  };
  for (let column = left; column < right; column++) add(column, top);
  for (let row = top; row < bottom; row++) add(right, row);
  for (let column = right; column > left; column--) add(column, bottom);
  for (let row = bottom; row > top; row--) add(left, row);
  return outline;
}

/** Streets that lead out of town, so the map has no hard edge. None of them cross the river. */
export function outskirts(): Polygon[] {
  const far = 900;
  const result: Polygon[] = [];
  for (let column = 0; column < COLUMNS; column++) {
    const [north, south] = [corner(column, 0), corner(column, ROWS - 1)];
    result.push([[north.x, north.y], [north.x, -far]], [[south.x, south.y], [south.x, south.y + far]]);
  }
  for (let row = 0; row < ROWS; row++) {
    const [west, east] = [corner(0, row), corner(COLUMNS - 1, row)];
    result.push([[west.x, west.y], [-far, west.y]], [[east.x, east.y], [east.x + far, east.y]]);
  }
  return result.filter((line) => new Set(line.map(([x, y]) => x < riverAt(y))).size === 1);
}

export const river = (): Polygon => [-900, 1800].map((y) => [riverAt(y), y]);
