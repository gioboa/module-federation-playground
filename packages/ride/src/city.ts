export interface Junction {
  id: number;
  x: number;
  y: number;
}

export interface Street {
  a: number;
  b: number;
  km: number;
  /** Avenues are wider and faster. */
  avenue: boolean;
}

export const COLUMNS = 13;
export const ROWS = 9;
export const WIDTH = 1180;
export const HEIGHT = 830;

const KM_PER_UNIT = 0.0065;
const BRIDGES = [1, 4, 7];
const AVENUE_ROW = 4;
const AVENUE_COLUMN = 5;

/** The river runs from the top right to the bottom, with three bridges. */
export const riverAt = (y: number) => 860 - y * 0.32;

/** Junctions covered by the park, away from its edge. */
const PARK = new Set([5, 6, 7].flatMap((row) => [2, 3].map((column) => row * COLUMNS + column)));
export const PARK_BOUNDS = { left: 1, right: 4, top: 4, bottom: 8 };

export const at = (column: number, row: number) => row * COLUMNS + column;

/** Shifts junctions a little off the grid. Always the same city. */
function wobble(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return (value - Math.floor(value) - 0.5) * 30;
}

/** Room between the middle of the river and the nearest street. */
const BANK = 52;

const grid: Junction[] = Array.from({ length: COLUMNS * ROWS }, (_, id) => {
  const x = 60 + (id % COLUMNS) * 88 + wobble(id + 1);
  const y = Math.round(60 + Math.floor(id / COLUMNS) * 88 + wobble(id + 500));
  const river = riverAt(y);
  const dry = x < river ? Math.min(x, river - BANK) : Math.max(x, river + BANK);
  return { id, x: Math.round(dry), y };
});

function street(a: number, b: number): Street | undefined {
  if (PARK.has(a) || PARK.has(b)) return;
  const [from, to] = [grid[a], grid[b]];
  const row = Math.floor(a / COLUMNS);
  const horizontal = b === a + 1;
  const crosses = from.x < riverAt(from.y) !== to.x < riverAt(to.y);
  if (crosses && !(horizontal && BRIDGES.includes(row))) return;
  return {
    a,
    b,
    km: Math.round(Math.hypot(to.x - from.x, to.y - from.y) * KM_PER_UNIT * 1000) / 1000,
    avenue: horizontal ? row === AVENUE_ROW : a % COLUMNS === AVENUE_COLUMN,
  };
}

export const STREETS: Street[] = grid.flatMap(({ id }) => [
  ...((id + 1) % COLUMNS ? [street(id, id + 1)] : []),
  ...(id + COLUMNS < grid.length ? [street(id, id + COLUMNS)] : []),
]).filter((street) => street !== undefined);

const connected = new Set(STREETS.flatMap(({ a, b }) => [a, b]));

export const JUNCTIONS: Junction[] = grid.filter(({ id }) => connected.has(id));

export const isJunction = (id: unknown): id is number => connected.has(id as number);

export const junction = (id: number) => grid[id];
