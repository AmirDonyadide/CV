import { leg, round, type SceneModel } from "../progress.ts";

// Scene 04. Two 7 x 7 grids of the same cells, Red and near infrared, and the
// index computed from them cell by cell. The reflectance values are invented.

export const NDVI_GRID = { size: 7, cell: 28, gap: 2, top: 46, left: [24, 256, 488] } as const;
export const GRID_SPAN = NDVI_GRID.size * NDVI_GRID.cell + (NDVI_GRID.size - 1) * NDVI_GRID.gap;

export interface BandCell { column: number; row: number; red: number | null; nir: number | null }

/** Invented reflectance: a river, vegetated fields, and bare or sparsely vegetated ground. */
function reflectance(column: number, row: number): { red: number; nir: number } {
  const water = Math.abs(column - (2.3 + 1.2 * Math.sin(0.75 * row))) < 0.7;
  if (water) return { red: 0.06, nir: 0.03 + 0.01 * ((column + row) % 2) };
  const field = (column >= 4 && row <= 3) || (column <= 1 && row >= 4);
  if (field) return { red: 0.05 + 0.01 * ((column + row) % 3), nir: 0.5 + 0.02 * ((column * 2 + row) % 3) };
  const sparse = (column + row) % 3 === 0;
  return sparse ? { red: 0.12, nir: 0.3 } : { red: 0.24 + 0.02 * ((column + row) % 2), nir: 0.32 + 0.02 * (column % 2) };
}

/** One cell has no Red value, and one has zero in both bands. Both must stay without an index. */
export const MISSING_CELL = { column: 6, row: 6 } as const;
export const ZERO_CELL = { column: 0, row: 0 } as const;

export const bandCells: readonly BandCell[] = Array.from({ length: NDVI_GRID.size ** 2 }, (_, index) => {
  const column = index % NDVI_GRID.size;
  const row = Math.floor(index / NDVI_GRID.size);
  if (column === MISSING_CELL.column && row === MISSING_CELL.row) return { column, row, red: null, nir: 0.31 };
  if (column === ZERO_CELL.column && row === ZERO_CELL.row) return { column, row, red: 0, nir: 0 };
  return { column, row, ...reflectance(column, row) };
});

export type IndexValue =
  | { kind: "value"; value: number }
  /** A band has no value for this cell. */
  | { kind: "missing" }
  /** Both bands are zero: the quotient is undefined. */
  | { kind: "undefined" };

/** NDVI = (NIR - Red) / (NIR + Red), with its two cases that have no result. */
export function ndvi(nir: number | null, red: number | null): IndexValue {
  if (nir === null || red === null || Number.isNaN(nir) || Number.isNaN(red)) return { kind: "missing" };
  const sum = nir + red;
  if (sum === 0) return { kind: "undefined" };
  return { kind: "value", value: (nir - red) / sum };
}

export const indexCells = bandCells.map((cell) => ({ column: cell.column, row: cell.row, index: ndvi(cell.nir, cell.red) }));

/** The cell the example follows through the calculation: a vegetated one. */
export const FOLLOWED = { column: 5, row: 1 } as const;
export const followedCell = bandCells.find((cell) => cell.column === FOLLOWED.column && cell.row === FOLLOWED.row) as BandCell & { red: number; nir: number };
export const followedIndex = (followedCell.nir - followedCell.red) / (followedCell.nir + followedCell.red);

const channel = (from: number, to: number, t: number) => Math.round(from + (to - from) * Math.min(1, Math.max(0, t)));
const blend = (from: readonly number[], to: readonly number[], t: number) =>
  `rgb(${channel(from[0], to[0], t)} ${channel(from[1], to[1], t)} ${channel(from[2], to[2], t)})`;

/** A band is drawn as brightness: darker for low reflectance, lighter for high. */
export const bandColour = (value: number) => blend([22, 28, 32], [226, 232, 234], value / 0.56);

/**
 * The index scale, the same for the grid and for its legend: blue below zero,
 * a dull earth tone for low values, green for high ones.
 */
export function indexColour(value: number): string {
  if (value < 0) return blend([34, 58, 70], [69, 160, 205], -value / 0.5);
  if (value < 0.25) return blend([58, 60, 58], [140, 132, 112], value / 0.25);
  return blend([58, 104, 92], [102, 219, 196], (value - 0.25) / 0.6);
}

export const cellOrigin = (grid: 0 | 1 | 2, column: number, row: number) => ({
  x: NDVI_GRID.left[grid] + column * (NDVI_GRID.cell + NDVI_GRID.gap),
  y: NDVI_GRID.top + row * (NDVI_GRID.cell + NDVI_GRID.gap),
});

/** The share of the index grid that is on show, as a width, and the cells of it that are complete and have an index. */
const revealed = (compute: number) => round(GRID_SPAN * compute);
export const indexedAt = (compute: number) => indexCells.filter((cell) => cell.index.kind === "value"
  && cell.column * (NDVI_GRID.cell + NDVI_GRID.gap) + NDVI_GRID.cell <= revealed(compute)).length;

/** Stops: two co-registered bands, the index formula, follow one cell, computed index. */
export const ndviModel: SceneModel = (progress) => {
  const formula = leg(progress, 0);
  const follow = leg(progress, 1);
  const compute = leg(progress, 2);
  return {
    formula: { "--lit": formula },
    worked: { opacity: follow },
    followed: { opacity: follow },
    "index-one": { opacity: follow },
    "index-reveal": { width: revealed(compute) },
    indexed: { text: String(indexedAt(compute)) },
    "indexed-reading": { opacity: compute > 0 ? 1 : 0 },
    "key-scale": { "--lit": Math.max(follow * 0.6, compute) },
    "key-gaps": { "--lit": compute },
    "key-followed": { "--lit": follow },
  };
};
