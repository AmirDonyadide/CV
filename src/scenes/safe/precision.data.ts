import type { XY } from "../../geometry/polygon.ts";

// Five invented records and what can be said about each. The place is read off a local grid of the drawing:
// a letter and a number, and no coordinate that would look more exact than the evidence is.

export const PRECISION_MAP = { width: 390, height: 300 } as const;
export const GRID = { columns: 8, rows: 6, left: 19, top: 15, size: 44, height: 45 } as const;

/** The building that is confirmed, and the street that is. */
export const building: readonly XY[] = [[158, 114], [214, 114], [214, 146], [190, 146], [190, 160], [158, 160]];
export const street: readonly XY[] = [[31, 214], [112, 206], [196, 186], [262, 176], [345, 178]];
/** The outlines of three candidates that nothing tells apart. */
export const undecided: readonly (readonly XY[])[] = [
  [[70, 82], [112, 82], [112, 118], [70, 118]], [[196, 218], [246, 218], [246, 250], [196, 250]], [[292, 104], [330, 104], [330, 146], [292, 146]],
];

export interface PrecisionCase {
  id: "building" | "street" | "undecided" | "empty" | "unsearched";
  /** Requests planned, and candidates returned. */
  requests: number;
  candidates: number;
  /** The finest level the leading candidate has, and how many other sources confirm it. */
  level: "building" | "street" | null;
  confirmations: number;
}

export const precisionCases: readonly PrecisionCase[] = [
  { id: "building", requests: 2, candidates: 3, level: "building", confirmations: 1 },
  { id: "street", requests: 2, candidates: 2, level: "street", confirmations: 1 },
  { id: "undecided", requests: 2, candidates: 3, level: "building", confirmations: 0 },
  { id: "empty", requests: 1, candidates: 0, level: null, confirmations: 0 },
  { id: "unsearched", requests: 0, candidates: 0, level: null, confirmations: 0 },
];

export type Outcome = "point" | "street" | "withheld" | "empty" | "no-request";

/** The rule of this demonstration. A point needs a building and a second source. No request, no answer and no decision are three different things. */
export function outcomeOf({ requests, candidates, level, confirmations }: Omit<PrecisionCase, "id">): Outcome {
  if (requests === 0) return "no-request";
  if (candidates === 0) return "empty";
  if (level === null || confirmations === 0) return "withheld";
  return level === "building" ? "point" : "street";
}

export const cellName = (column: number, row: number) => `${String.fromCharCode(65 + column)}${row + 1}`;
const cellOf = ([x, y]: XY): string => cellName(Math.floor((x - GRID.left) / GRID.size), Math.floor((y - GRID.top) / GRID.height));

const centre = (outline: readonly XY[]): XY => {
  const [xs, ys] = [outline.map(([x]) => x), outline.map(([, y]) => y)];
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};
/** The one point of the example. It lies inside the confirmed building. */
export const point: XY = centre(building);
export const pointCell = cellOf(point);

/** The cells a line runs through, walked in steps of one unit. */
export function cellsAlong(line: readonly XY[]): string[] {
  const cells = new Set<string>();
  line.slice(1).forEach((end, index) => {
    const start = line[index];
    const steps = Math.ceil(Math.hypot(end[0] - start[0], end[1] - start[1]));
    for (let step = 0; step <= steps; step += 1) cells.add(cellOf([start[0] + ((end[0] - start[0]) * step) / steps, start[1] + ((end[1] - start[1]) * step) / steps]));
  });
  return [...cells];
}
export const streetCells = cellsAlong(street);
export const cellCount = GRID.columns * GRID.rows;
