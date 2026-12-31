import { isoPlanePoint, type IsoPlane } from "../../geometry/geometry.ts";
import { linePath, polygonPath, type XY } from "../../geometry/polygon.ts";
import { arriving, leaving, leg, round, type SceneModel } from "../progress.ts";
import { GRID, cells, contours, downslope, landUse, score, scoreClass, slope, summit } from "./terrain.geometry.ts";

// 3A. Three layers of one area as flat planes: terrain, slope and land use.
// They start apart and a little out of line, come together, slide into register
// on their corners and on a shared landmark, and end as a stack with the
// illustrative score on its top sheet. The stack stays centred on the middle plane;
// once the labels beside it have gone, it moves to the middle of the frame and grows.

const BASE: IsoPlane = { centre: { x: 300, y: 200 }, halfWidth: 240, halfHeight: 92 };

/** Where a terrain point falls on the middle plane. The other planes are the same drawing, moved. */
export const onPlane = ([u, v]: XY): XY => {
  const { x, y } = isoPlanePoint(BASE, u, v);
  return [x, y];
};

export const planeOutline = polygonPath([[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => onPlane([u, v])));
const corners = { left: onPlane([0, 1]), right: onPlane([1, 0]), front: onPlane([1, 1]) };
export const landmark = onPlane(summit);
export const planeLabelAnchor = corners.right;

const towards = (from: XY, to: XY): XY => [from[0] + (to[0] - from[0]) * 0.07, from[1] + (to[1] - from[1]) * 0.07];
/** A short angle at each corner of a plane: lit when the planes are in register. */
export const cornerMarks = (() => {
  const ring: XY[] = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => onPlane([u, v]));
  return ring.map((corner, index) => linePath([
    towards(corner, ring[(index + 3) % 4]), corner, towards(corner, ring[(index + 1) % 4]),
  ])).join("");
})();

/** Terrain: the contour lines, laid on the plane. */
export const terrainPath = contours.map((item) => item.lines.map((line) => linePath(line.map(onPlane))).join("")).join("");

const cellCorners = (column: number, row: number): XY[] => [
  [column / GRID.columns, row / GRID.rows], [(column + 1) / GRID.columns, row / GRID.rows],
  [(column + 1) / GRID.columns, (row + 1) / GRID.rows], [column / GRID.columns, (row + 1) / GRID.rows],
].map(([u, v]) => onPlane([u, v]));

/** Slope: one tick per cell, pointing downslope, longer where the ground is steeper. */
export const slopePath = (() => {
  const steepest = Math.max(...cells.map((cell) => slope(cell.u, cell.v)));
  return cells.map((cell) => {
    const [du, dv] = downslope(cell.u, cell.v);
    const half = 0.008 + 0.034 * (slope(cell.u, cell.v) / steepest);
    return linePath([onPlane([cell.u - du * half, cell.v - dv * half]), onPlane([cell.u + du * half, cell.v + dv * half])]);
  }).join("");
})();

/** Land use: a small tree on forest cells, a small block on built-up cells; open land stays empty. */
export const forestPath = cells.filter((cell) => landUse(cell.u, cell.v) === "forest").map((cell) => {
  const [x, y] = onPlane([cell.u, cell.v]);
  return `M${round(x - 5)} ${round(y + 4)}L${round(x)} ${round(y - 7)}L${round(x + 5)} ${round(y + 4)}Z`;
}).join("");
export const builtPath = cells.filter((cell) => landUse(cell.u, cell.v) === "built")
  .map((cell) => {
    // Drawn a little inside its cell, so neighbouring blocks stay apart.
    const [cx, cy] = onPlane([cell.u, cell.v]);
    return polygonPath(cellCorners(cell.column, cell.row).map(([x, y]) => [cx + (x - cx) * 0.62, cy + (y - cy) * 0.62] as XY));
  }).join("");

/** The illustrative score by cell: the cells of the middle class and of the higher class. */
const classPath = (wanted: number) => cells.filter((cell) => scoreClass(score(cell.u, cell.v)) === wanted)
  .map((cell) => polygonPath(cellCorners(cell.column, cell.row))).join("");
export const middleClassPath = classPath(1);
export const higherClassPath = classPath(2);

/** The three planes, from the bottom of the stack up: its place in the stack and how far it starts out of line. */
export const planes = [
  { id: "terrain", level: -1, shift: 0 },
  { id: "slope", level: 0, shift: 26 },
  { id: "use", level: 1, shift: -26 },
] as const;

const SPREAD = 84;
const CLOSE = 40;
const RESTING = 9;
/** Distance between two neighbouring planes: wide at the start, a sheet's thickness once registered. */
export function planeSpacing(progress: number): number {
  return SPREAD - (SPREAD - CLOSE) * leg(progress, 0) - (CLOSE - RESTING) * leg(progress, 1);
}
/** Share of the starting sideways shift that is left: all of it until the planes register. */
export const planeMisalignment = (progress: number) => 1 - leg(progress, 1);

/** How far a plane is moved from the middle plane's place. */
export function planeOffset(plane: (typeof planes)[number], progress: number): XY {
  return [round(plane.shift * planeMisalignment(progress)), round(-plane.level * planeSpacing(progress))];
}

const STAGE_CENTRE = 360;
const RESULT_SCALE = 1.28;
/** Where the whole stack sits: beside its labels at first, centred and larger for the result. */
export function stackPlacement(progress: number): { x: number; scale: number } {
  const result = leg(progress, 2);
  return { x: round(BASE.centre.x + (STAGE_CENTRE - BASE.centre.x) * result), scale: round(1 + (RESULT_SCALE - 1) * result) };
}

/** The widest sideways distance between two planes, in drawing units: nothing is left of it once they are in register. */
export const widestOffset = (progress: number) => {
  const shifts = planes.map((plane) => planeOffset(plane, progress)[0]);
  return Math.round(Math.max(...shifts) - Math.min(...shifts));
};
/** Cells of the grid in the higher class of the drawing's own score. */
export const higherCells = cells.filter((cell) => scoreClass(score(cell.u, cell.v)) === 2).length;
export const cellCount = cells.length;

/** Progress of the homepage preview: the registered stack with the score on top. */
export const LAYERS_PREVIEW_PROGRESS = 1;

/** Stops: separate layers, bring them together, register corners and landmark, illustrative susceptibility. */
export const layersModel: SceneModel = (progress) => {
  const together = leg(progress, 0);
  const registered = leg(progress, 1);
  const result = leg(progress, 2);
  const offsets = planes.map((plane) => planeOffset(plane, progress));
  const moved = (point: XY, index: number) => `${round(point[0] + offsets[index][0])} ${round(point[1] + offsets[index][1])}`;
  // A guide runs through the same point of all three planes: straight once they are in register.
  const guide = (point: XY) => `M${moved(point, 0)}L${moved(point, 1)}L${moved(point, 2)}`;
  const label = (index: number) => ({
    "--x": (planeLabelAnchor[0] + offsets[index][0] + 12) / 7.2,
    "--y": (planeLabelAnchor[1] + offsets[index][1]) / 4,
    opacity: 1 - registered,
  });
  const placement = stackPlacement(progress);
  return {
    // Scaled about the middle plane's centre, which moves to the middle of the frame.
    stack: {
      transform: `translate(${round(placement.x - BASE.centre.x * placement.scale)} ${round(BASE.centre.y * (1 - placement.scale))}) scale(${placement.scale})`,
    },
    "plane-terrain": { transform: `translate(${offsets[0][0]} ${offsets[0][1]})` },
    "plane-slope": { transform: `translate(${offsets[1][0]} ${offsets[1][1]})` },
    "plane-use": { transform: `translate(${offsets[2][0]} ${offsets[2][1]})` },
    guides: {
      d: `${guide(corners.left)}${guide(corners.right)}${guide(corners.front)}${guide(landmark)}`,
      opacity: together,
    },
    registered: { opacity: registered },
    "label-terrain": label(0),
    "label-slope": label(1),
    "label-use": label(2),
    "use-symbols": { opacity: 1 - 0.85 * result },
    result: { opacity: result },
    offset: { text: String(widestOffset(progress)) },
    // The readings take turns: once the planes are in register, what is computed on them is of interest.
    "offset-reading": { opacity: leaving(result) },
    "score-reading": { opacity: arriving(result) },
    "key-score": { "--lit": result },
  };
};
