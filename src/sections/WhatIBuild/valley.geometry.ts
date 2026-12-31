import { contourLines } from "../../geometry/contours.ts";
import type { XY } from "../../geometry/polygon.ts";

// One invented valley, seen three times: as relief, with a layer of classes on it, and from above as a map.
// Nothing in it is taken from the study area, and its classes come from a drawing rule, not from the
// project's model.
//
// The ground is 3 wide (x, west to east) and 2 deep (y, north to south) around its middle; z is the height
// in the same unit. It is divided into square cells, so a cell is a square on the map as well.

export const GROUND = { halfWidth: 1.5, halfDepth: 1 } as const;
export const COLUMNS = 48;
export const ROWS = 32;
export const CELL = (GROUND.halfWidth * 2) / COLUMNS;
/** How far the block of land goes down below the height 0. */
export const BLOCK_BASE = -0.12;

export interface Cell {
  readonly column: number;
  readonly row: number;
}
/** Susceptibility class, 1 (lowest) to 4 (highest). */
export type SusceptibilityClass = 1 | 2 | 3 | 4;

const { sin, cos, exp, hypot, min, max } = Math;
const clamp = (value: number, low: number, high: number) => min(high, max(low, value));

/** Middle of the river at a depth y. */
export const riverAt = (y: number) => 0.171 * sin(y * 5.25 + 0.47) + 0.055 * cos(y * 8.6 - 0.15) + 0.027 * y;
export const RIVER_HALF_WIDTH = 0.034;
/** The road crosses the valley from west to east. */
export const roadAt = (x: number) => 0.26 + 0.1 * sin(x * 3.33 + 0.6) + 0.072 * sin(x * 6.93 - 1) + 0.027 * x;

const hill = (x: number, y: number, atX: number, atY: number, width: number, depth: number) =>
  exp(-(((x - atX) / width) ** 2 + ((y - atY) / depth) ** 2));

/** Height of the ground. The river has cut its way through hills that would otherwise close the valley. */
export function heightAt(x: number, y: number): number {
  const valley = 1 - exp(-(((x - riverAt(y)) / 0.37) ** 2));
  const hills = 0.08
    + 0.76 * hill(x, y, -1.02, -0.46, 0.58, 0.39)
    + 0.55 * hill(x, y, 0.9, -0.41, 0.6, 0.51)
    + 0.3 * hill(x, y, 1.22, 0.24, 0.35, 0.47)
    + 0.38 * hill(x, y, -1.22, 0.55, 0.47, 0.48)
    + 0.18 * hill(x, y, -0.51, 0.1, 0.54, 0.33)
    + 0.14 * hill(x, y, 0.62, 0.69, 0.78, 0.33);
  // Gullies and spurs: without them the slopes are as smooth as a cushion.
  const grain = 0.021 * cos(8.7 * x + 4 * y) + 0.026 * sin(x * 8 + sin(7 * y) * 1.3) + 0.01 * sin(22 * y - 5.3 * x);
  return 0.03 * (1 - y) + valley * (hills + grain);
}

const xOf = (column: number) => -GROUND.halfWidth + column * CELL;
const yOf = (row: number) => -GROUND.halfDepth + row * CELL;

/** A table with a value for every row and column: `table[row][column]`. */
const grid = <Value>(rows: number, columns: number, value: (column: number, row: number) => Value): Value[][] =>
  Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_item, column) => value(column, row)));

/** Heights at the corners of the cells: `corners[row][column]`. */
const corners = grid(ROWS + 1, COLUMNS + 1, (column, row) => heightAt(xOf(column), yOf(row)));
export const cornerHeight = (column: number, row: number) => corners[row][column];

/** Middle of a cell, on the ground. */
export function cellCentre({ column, row }: Cell): readonly [x: number, y: number, z: number] {
  const [x, y] = [xOf(column + 0.5), yOf(row + 0.5)];
  return [x, y, (corners[row][column] + corners[row][column + 1] + corners[row + 1][column] + corners[row + 1][column + 1]) / 4];
}

/** The cell a point of the ground lies in, or null beside the ground. */
export function cellAt(x: number, y: number): Cell | null {
  const column = Math.floor((x + GROUND.halfWidth) / CELL);
  const row = Math.floor((y + GROUND.halfDepth) / CELL);
  return column >= 0 && column < COLUMNS && row >= 0 && row < ROWS ? { column, row } : null;
}
/** The cell `columns` to the east and `rows` to the south, or the last one before the edge. */
export const cellBeside = ({ column, row }: Cell, columns: number, rows: number): Cell => ({
  column: clamp(column + columns, 0, COLUMNS - 1),
  row: clamp(row + rows, 0, ROWS - 1),
});

const slopeAt = (x: number, y: number) => {
  const step = CELL / 2;
  return hypot(heightAt(x + step, y) - heightAt(x - step, y), heightAt(x, y + step) - heightAt(x, y - step)) / (2 * step);
};

/** Slope of the drawn ground in the middle of a cell, in degrees. */
export const slopeOf = ({ column, row }: Cell) => Math.round((Math.atan(slopeAt(xOf(column + 0.5), yOf(row + 0.5))) * 180) / Math.PI);

/** The drawing rule behind the classes: steep ground scores higher, and a little more so high up. Made up for this picture. */
function classOf(column: number, row: number): SusceptibilityClass {
  const [x, y] = [xOf(column + 0.5), yOf(row + 0.5)];
  const score = slopeAt(x, y) + 0.28 * heightAt(x, y) + 0.05 * cos(5.3 * x - 3 * y) - 0.03 * sin(10 * y + 1.3 * x);
  return score > 1.28 ? 4 : score > 0.86 ? 3 : score > 0.46 ? 2 : 1;
}

/** Light from the north-west, 0 to 1, as relief is shaded on maps. */
function lightOn(column: number, row: number): number {
  const east = (corners[row][column + 1] + corners[row + 1][column + 1] - corners[row][column] - corners[row + 1][column]) / (2 * CELL);
  const south = (corners[row + 1][column] + corners[row + 1][column + 1] - corners[row][column] - corners[row][column + 1]) / (2 * CELL);
  return clamp(0.46 + 0.42 * east + 0.3 * south + 0.1 * corners[row][column], 0, 1);
}

const classes = grid(ROWS, COLUMNS, classOf);
const light = grid(ROWS, COLUMNS, lightOn);
export const classAt = ({ column, row }: Cell) => classes[row][column];
export const lightAt = (column: number, row: number) => light[row][column];

/** The cell the story follows: on a steep slope that faces the viewer, in the highest class. */
export const FOLLOWED_CELL: Cell = { column: 15, row: 9 };

// --- Lines on the ground ----------------------------------------------------------------------

/** Points on the ground, three numbers each: x, y and the height. */
export type GroundLine = Float32Array;
const groundLine = (points: readonly XY[], lift = 0): GroundLine => Float32Array.from(points.flatMap(([x, y]) => [x, y, heightAt(x, y) + lift]));

const alongRiver = Array.from({ length: 81 }, (_, index) => index / 40 - 1);
/** The water's surface: its west bank from north to south, and its east bank. */
export const riverBanks = [-1, 1].map((side) => groundLine(alongRiver.map((y): XY => [riverAt(y) + side * RIVER_HALF_WIDTH, y])));
export const riverBackwards = groundLine(alongRiver.map((y): XY => [riverAt(y) + RIVER_HALF_WIDTH, y]).reverse());

export const road = groundLine(Array.from({ length: 91 }, (_, index): XY => {
  const x = (index / 90) * 2 * GROUND.halfWidth - GROUND.halfWidth;
  return [x, roadAt(x)];
}));

/** Where the road meets the river. */
export const crossing = (() => {
  let x = 0;
  for (let step = 0; step < 30; step += 1) x = riverAt(roadAt(x));
  return { x, y: roadAt(x) };
})();
/** The bridge carries the road from one bank to the other, a little above the water. */
export const bridge = groundLine(Array.from({ length: 7 }, (_, index): XY => {
  const x = crossing.x + (index / 3 - 1) * RIVER_HALF_WIDTH * 2.1;
  return [x, roadAt(x)];
}), 0.012);

export interface House {
  /** Its four corners on the ground. */
  readonly base: GroundLine;
  /** The same corners under a level roof. */
  readonly roof: GroundLine;
}
const HOUSE_HEIGHT = 0.045;
function house(plan: readonly XY[]): House {
  const base = groundLine(plan);
  const top = max(...plan.map(([x, y]) => heightAt(x, y))) + HOUSE_HEIGHT;
  return { base, roof: base.map((value, index) => (index % 3 === 2 ? top : value)) };
}
/** Houses on the level ground beside the road and the river: west and north edge, width and depth of each. */
export const houses: readonly House[] = ([
  [0.5, 0.52, 0.07, 0.046], [0.61, 0.48, 0.05, 0.062], [0.61, 0.6, 0.074, 0.044], [0.49, 0.62, 0.056, 0.05], [0.72, 0.53, 0.054, 0.05],
  [0.28, 0.2, 0.056, 0.044], [0.36, 0.25, 0.046, 0.056], [-0.2, 0.42, 0.066, 0.044], [-0.3, 0.36, 0.05, 0.054],
] as const).map(([x, y, width, depth]) => house([[x, y], [x + width, y], [x + width, y + depth], [x, y + depth]]));

// --- Contour lines ----------------------------------------------------------------------------

/** Contours are traced on a grid twice as fine as the cells. */
const FINE = 2;
const CONTOUR_STEP = 0.036;
/** Every fourth line is a heavier one, as on a printed map. */
const HEAVY_EVERY = 4;

/** Pieces of contour line that lie in one row of cells, five numbers each: two ends and their height. */
export interface ContourRow {
  readonly light: Float32Array;
  readonly heavy: Float32Array;
}

/**
 * The contour lines, cut at the rows of cells. The relief is painted row by row from the far edge to the
 * near one, and each row's lines with it: so a hill hides the lines behind it.
 */
export const contourRows: readonly ContourRow[] = (() => {
  const step = CELL / FINE;
  const field = grid(ROWS * FINE + 1, COLUMNS * FINE + 1, (column, row) => heightAt(-GROUND.halfWidth + column * step, -GROUND.halfDepth + row * step));
  const highest = max(...field.flat());
  const rows = Array.from({ length: ROWS }, () => ({ light: [] as number[], heavy: [] as number[] }));
  for (let index = 1; index * CONTOUR_STEP + 0.02 < highest; index += 1) {
    const level = index * CONTOUR_STEP + 0.02;
    for (const line of contourLines(field, level)) {
      for (let end = 1; end < line.length; end += 1) {
        const [[x1, y1], [x2, y2]] = [line[end - 1], line[end]];
        const row = clamp(Math.floor((y1 + y2) / 2 / FINE), 0, ROWS - 1);
        rows[row][index % HEAVY_EVERY === 0 ? "heavy" : "light"].push(
          x1 * step - GROUND.halfWidth, y1 * step - GROUND.halfDepth, x2 * step - GROUND.halfWidth, y2 * step - GROUND.halfDepth, level,
        );
      }
    }
  }
  return rows.map(({ light: fine, heavy }) => ({ light: Float32Array.from(fine), heavy: Float32Array.from(heavy) }));
})();

/** The highest corner of a cell and where it stands: a camera that shows the whole valley has to fit it. */
export const SUMMIT = (() => {
  const height = max(...corners.flat());
  const row = corners.findIndex((line) => line.includes(height));
  return { height, place: [xOf(corners[row].indexOf(height)), yOf(row)] as const };
})();
