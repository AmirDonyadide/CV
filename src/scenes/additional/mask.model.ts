import { pointInPolygon, polygonPath, type XY } from "../../geometry/polygon.ts";
import { drawOffset, leg, type SceneModel } from "../progress.ts";

// Scene 05. A raster layer of fractions, a polygon drawn over it, and a change
// applied to the cells the polygon selects. The values are invented.

export const MASK_GRID = { columns: 12, rows: 8, cell: 44, gap: 2, left: 85, top: 17 } as const;
const PITCH = MASK_GRID.cell + MASK_GRID.gap;

/** The polygon, in the drawing's own units. */
// Its vertices are placed so that no cell centre lies within 6 units of an edge: the rule reads without doubt.
export const maskPolygon: readonly XY[] = [[261, 54], [438, 48], [566, 146], [525, 307], [353, 358], [210, 226]];
export const maskPath = polygonPath(maskPolygon);

export interface RasterCell { column: number; row: number; x: number; y: number; centre: XY; value: number; selected: boolean; changed: number }

/** The change the example applies inside the polygon: a percentage, capped at a fraction of 1. */
export const CHANGE_PERCENT = 50;
export const applyChange = (value: number) => Math.min(1, value * (1 + CHANGE_PERCENT / 100));

/**
 * The rule this drawing uses: a cell is selected when its centre lies inside
 * the polygon. LayerAlterator's public code burns each polygon with rasterio's
 * `rasterize` and its default `all_touched=False`, which selects by pixel
 * centre as well; the scene's note says so.
 */
export const isSelected = (centre: XY) => pointInPolygon(centre, maskPolygon);

const fraction = (column: number, row: number) =>
  Math.min(0.62, Math.max(0.08, 0.34 + 0.2 * Math.sin(0.9 * column + 0.4 * row) + 0.12 * Math.cos(0.8 * row - 0.35 * column)));

export const rasterCells: readonly RasterCell[] = Array.from({ length: MASK_GRID.columns * MASK_GRID.rows }, (_, index) => {
  const column = index % MASK_GRID.columns;
  const row = Math.floor(index / MASK_GRID.columns);
  const x = MASK_GRID.left + column * PITCH;
  const y = MASK_GRID.top + row * PITCH;
  const centre: XY = [x + MASK_GRID.cell / 2, y + MASK_GRID.cell / 2];
  const value = Math.round(fraction(column, row) * 100) / 100;
  const selected = isSelected(centre);
  return { column, row, x, y, centre, value, selected, changed: selected ? applyChange(value) : value };
});

export const maskCounts = {
  changed: rasterCells.filter((cell) => cell.selected).length,
  unchanged: rasterCells.filter((cell) => !cell.selected).length,
};

/** One selected cell to read before and after the change. It stands in the middle of the polygon. */
export const readCell = rasterCells.filter((cell) => cell.selected)
  .reduce((nearest, cell) => (Math.hypot(cell.centre[0] - 380, cell.centre[1] - 190) < Math.hypot(nearest.centre[0] - 380, nearest.centre[1] - 190) ? cell : nearest));

const shade = (from: readonly number[], to: readonly number[], t: number) =>
  `rgb(${from.map((value, index) => Math.round(value + (to[index] - value) * Math.min(1, Math.max(0, t)))).join(" ")})`;
/** A fraction as brightness. */
export const valueColour = (value: number) => shade([20, 26, 30], [150, 162, 168], value);
/** A changed fraction, on the result scale. */
export const changedColour = (value: number) => shade([26, 62, 58], [102, 219, 196], value);

/** Dots as a path: one zero-length stroke per point, drawn with round caps. */
export const dotsPath = (points: readonly XY[]) => points.map(([x, y]) => `M${x} ${y}h0`).join("");
export const selectedCentres = dotsPath(rasterCells.filter((cell) => cell.selected).map((cell) => cell.centre));
export const otherCentres = dotsPath(rasterCells.filter((cell) => !cell.selected).map((cell) => cell.centre));

/** Stops: raster layer, trace a polygon, select cells by their centres, apply the change. */
export const maskModel: SceneModel = (progress) => {
  const trace = leg(progress, 0);
  const select = leg(progress, 1);
  const apply = leg(progress, 2);
  return {
    polygon: { "stroke-dashoffset": drawOffset(trace), opacity: trace > 0 ? 1 : 0 },
    vertices: { opacity: trace },
    centres: { opacity: select * (1 - 0.6 * apply) },
    selection: { opacity: select * (1 - apply) },
    changed: { opacity: apply },
    "key-polygon": { "--lit": trace },
    "key-selected": { "--lit": select },
    "key-changed": { "--lit": apply },
    count: { opacity: apply },
    "cell-mark": { opacity: select },
    // The cell has the value it was given or the changed one, and none in between.
    "cell-before": { opacity: select > 0.5 && apply <= 0.5 ? 1 : 0 },
    "cell-after": { opacity: apply > 0.5 ? 1 : 0 },
  };
};
