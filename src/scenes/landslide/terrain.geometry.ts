import { contourLines } from "../../geometry/contours.ts";
import type { XY } from "../../geometry/polygon.ts";

// One synthetic terrain, shared by the three Landslide scenes. Everything is
// derived from the same small surface: the contour lines, the profile along a
// transect, the slope, and an illustrative susceptibility score. The surface is
// invented; it is not a model of the study area, and the score is a drawing
// rule, not the project's Random Forest.
//
// The terrain lives on the unit square: u runs west to east, v north to south.

/** Elevation, relative: about 0.1 in the valley floor and 1 on the main summit. */
export function elevation(u: number, v: number): number {
  const summit = 0.76 * Math.exp(-(((u - 0.36) ** 2) / 0.05 + ((v - 0.42) ** 2) / 0.075));
  const shoulder = 0.4 * Math.exp(-(((u - 0.76) ** 2) / 0.03 + ((v - 0.6) ** 2) / 0.06));
  return 0.14 + summit + shoulder + 0.07 * (1 - v);
}

/** The main summit: a landmark every layer shares. */
export const summit: XY = [0.36, 0.42];

const STEP = 0.004;
/** Steepness: the size of the elevation gradient. */
export function slope(u: number, v: number): number {
  const du = (elevation(u + STEP, v) - elevation(u - STEP, v)) / (2 * STEP);
  const dv = (elevation(u, v + STEP) - elevation(u, v - STEP)) / (2 * STEP);
  return Math.hypot(du, dv);
}

/** Downslope direction as a unit vector, or zero where the ground is flat. */
export function downslope(u: number, v: number): XY {
  const du = (elevation(u + STEP, v) - elevation(u - STEP, v)) / (2 * STEP);
  const dv = (elevation(u, v + STEP) - elevation(u, v - STEP)) / (2 * STEP);
  const size = Math.hypot(du, dv);
  return size < 1e-6 ? [0, 0] : [-du / size, -dv / size];
}

/** Share of forest cover, 0 to 1: a wooded belt on the northern and western flanks. */
export function forestCover(u: number, v: number): number {
  const belt = Math.exp(-(((u - 0.2) ** 2) / 0.05 + ((v - 0.3) ** 2) / 0.09));
  const grove = 0.8 * Math.exp(-(((u - 0.86) ** 2) / 0.02 + ((v - 0.32) ** 2) / 0.03));
  return Math.min(1, belt + grove);
}

/** A small built-up patch on the gentle ground in the south. */
export const isBuiltUp = (u: number, v: number) => Math.hypot((u - 0.52) / 0.12, (v - 0.86) / 0.09) < 1;

export type LandUse = "forest" | "open" | "built";
export const landUse = (u: number, v: number): LandUse =>
  isBuiltUp(u, v) ? "built" : forestCover(u, v) > 0.5 ? "forest" : "open";

const MAX_SLOPE = (() => {
  let max = 0;
  for (let i = 0; i <= 60; i += 1) for (let j = 0; j <= 60; j += 1) max = Math.max(max, slope(i / 60, j / 60));
  return max;
})();

/**
 * The illustrative score, 0 to 1: steeper ground scores higher, forest cover
 * lowers it. This is a rule made up for the drawing. It stands in for a model
 * output only in the sense that it combines the layers shown.
 */
export const score = (u: number, v: number) => (slope(u, v) / MAX_SLOPE) * (1 - 0.55 * forestCover(u, v));

/** Class limits of the illustrative score: below the first is "lower", from the second up is "higher". */
export const SCORE_CLASSES = [0.34, 0.58] as const;
export type ScoreClass = 0 | 1 | 2;
export const scoreClass = (value: number): ScoreClass => (value >= SCORE_CLASSES[1] ? 2 : value >= SCORE_CLASSES[0] ? 1 : 0);

/** The raster the layer scenes draw: 12 columns by 8 rows, read at cell centres. */
export const GRID = { columns: 12, rows: 8 } as const;
export interface Cell { column: number; row: number; u: number; v: number }
export const cells: readonly Cell[] = Array.from({ length: GRID.columns * GRID.rows }, (_, index) => {
  const column = index % GRID.columns;
  const row = Math.floor(index / GRID.columns);
  return { column, row, u: (column + 0.5) / GRID.columns, v: (row + 0.5) / GRID.rows };
});

/** Samples a field on a regular grid of nodes: `field[row][column]`. */
function sample(field: (u: number, v: number) => number, columns: number, rows: number): number[][] {
  return Array.from({ length: rows + 1 }, (_row, row) =>
    Array.from({ length: columns + 1 }, (_column, column) => field(column / columns, row / rows)));
}

const FINE = { columns: 72, rows: 48 } as const;
const toUnit = (lines: XY[][]): XY[][] => lines.map((line) => line.map(([x, y]) => [x / FINE.columns, y / FINE.rows] as XY));

/** Contour levels, from the valley floor up. The lowest one closes inside the frame on every side. */
export const CONTOUR_LEVELS = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9] as const;
const elevationGrid = sample(elevation, FINE.columns, FINE.rows);
/** Contour lines by level, in unit coordinates. */
export const contours: readonly { level: number; lines: XY[][] }[] = CONTOUR_LEVELS.map((level) => ({
  level,
  lines: toUnit(contourLines(elevationGrid, level)),
}));

/** Outline of the zone where the illustrative score is in its higher class. */
export const susceptibleZone: XY[][] = toUnit(contourLines(sample(score, FINE.columns, FINE.rows), SCORE_CLASSES[1]));
export const inSusceptibleZone = ([u, v]: XY) => score(u, v) >= SCORE_CLASSES[1];

/** Illustrative settlements. Which of them lie inside the zone follows from the score, not from this list. */
export const settlements: readonly { id: string; at: XY }[] = [
  { id: "s1", at: [0.1, 0.16] },
  { id: "s2", at: [0.33, 0.9] },
  { id: "s3", at: [0.52, 0.86] },
  { id: "s4", at: [0.9, 0.86] },
  { id: "s5", at: [0.93, 0.2] },
  { id: "s6", at: [0.55, 0.3] },
  { id: "s7", at: [0.44, 0.67] },
  { id: "s8", at: [0.875, 0.62] },
];
export const exposedSettlements = settlements.filter((item) => inSusceptibleZone(item.at)).map((item) => item.id);

/** The transect of the profile scene: west to east across the summit's southern flank and the shoulder. */
export const TRANSECT = { v: 0.52, from: 0.05, to: 0.95 } as const;
export const transectPoint = (share: number): XY => [TRANSECT.from + (TRANSECT.to - TRANSECT.from) * share, TRANSECT.v];
/** Elevation along the transect at a share of its length, 0 at A and 1 at B. */
export const profileElevation = (share: number) => elevation(...transectPoint(share));
/** The profile as samples of [share, elevation]. */
export const profile: readonly XY[] = Array.from({ length: 91 }, (_, index) => [index / 90, profileElevation(index / 90)] as XY);

/** Shares of the transect at which it crosses each contour level. */
export const transectCrossings: readonly { level: number; share: number }[] = CONTOUR_LEVELS.flatMap((level) => {
  const found: { level: number; share: number }[] = [];
  for (let index = 0; index < 900; index += 1) {
    const a = profileElevation(index / 900) - level;
    const b = profileElevation((index + 1) / 900) - level;
    if (a === 0 || a * b < 0) found.push({ level, share: (index + a / (a - b)) / 900 });
  }
  return found;
});

/** Range of elevations a profile chart has to show. */
export const ELEVATION_RANGE = { min: 0.1, max: 1 } as const;
