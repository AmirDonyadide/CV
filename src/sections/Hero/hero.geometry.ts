import {
  arrowPath,
  polylineArrowPath,
  rectangleAnchor,
  transformPoint,
  type Point,
} from "../../geometry/geometry.ts";
export const coordinateCenter = { x: 128, y: 372 };
export const gridCenter = { x: 632, y: 372 };
export const heroDataFrame = { x: 884, y: 280, width: 142, height: 190 };
export const heroSystemFrame = { x: 1178, y: 238, width: 356, height: 286 };

export type VisualStateKey = "coordinate" | "points" | "grid" | "layers" | "data" | "model" | "system";
interface StateLayout {
  key: VisualStateKey;
  origin: readonly [number, number];
  activeX: number;
  activeScale: number;
  historyX: number;
  historyScale: number;
  historyOpacity: number;
  overviewX: number;
  overviewScale: number;
  overviewOpacity: number;
}

// History and overview positions are spaced so neighbours keep about 11 units
// (history, with 30 before the active system window) and 102 units (overview)
// between them; the overview row is centred
// in the 1600-unit drawing, with 30 units to spare at each end, so the system
// window is not cut off on screens narrower than 16:10.
export const stateLayouts: readonly StateLayout[] = [
  {
    key: "coordinate",
    origin: [coordinateCenter.x, coordinateCenter.y],
    activeX: 672,
    activeScale: 1.18,
    historyX: -8,
    historyScale: 0.72,
    historyOpacity: 0.38,
    overviewX: -53,
    overviewScale: 0.72,
    overviewOpacity: 0.52,
  },
  {
    key: "points",
    origin: [391, 372],
    activeX: 409,
    activeScale: 1,
    historyX: -147,
    historyScale: 0.58,
    historyOpacity: 0.4,
    overviewX: -101,
    overviewScale: 0.58,
    overviewOpacity: 0.48,
  },
  {
    key: "grid",
    origin: [gridCenter.x, gridCenter.y],
    activeX: 168,
    activeScale: 1,
    historyX: -260,
    historyScale: 0.66,
    historyOpacity: 0.42,
    overviewX: -124,
    overviewScale: 0.66,
    overviewOpacity: 0.56,
  },
  {
    key: "layers",
    origin: [766, 381],
    activeX: 34,
    activeScale: 1,
    historyX: -284,
    historyScale: 0.62,
    historyOpacity: 0.44,
    overviewX: -56,
    overviewScale: 0.62,
    overviewOpacity: 0.58,
  },
  {
    key: "data",
    origin: [955, 375],
    activeX: -155,
    activeScale: 1,
    historyX: -351,
    historyScale: 0.66,
    historyOpacity: 0.48,
    overviewX: -32,
    overviewScale: 0.66,
    overviewOpacity: 0.6,
  },
  {
    key: "model",
    origin: [1023, 363],
    activeX: -223,
    activeScale: 1,
    historyX: -309,
    historyScale: 0.64,
    historyOpacity: 0.52,
    overviewX: 101,
    overviewScale: 0.64,
    overviewOpacity: 0.65,
  },
  {
    key: "system",
    origin: [1356, 381],
    activeX: -376,
    activeScale: 1.03,
    historyX: -376,
    historyScale: 1.03,
    historyOpacity: 1,
    overviewX: 68,
    overviewScale: 0.82,
    overviewOpacity: 0.92,
  },
];

interface OverviewLayout {
  x: number;
  y: number;
  scale: number;
  opacity: number;
}

export const mobileOverviewLayouts: Record<VisualStateKey, OverviewLayout> = {
  coordinate: { x: 402, y: -112, scale: 0.62, opacity: 0.58 },
  points: { x: 309, y: -112, scale: 0.52, opacity: 0.56 },
  grid: { x: 238, y: -112, scale: 0.55, opacity: 0.62 },
  layers: { x: 274, y: -121, scale: 0.5, opacity: 0.66 },
  data: { x: -411, y: 75, scale: 0.62, opacity: 0.68 },
  model: { x: -282, y: 87, scale: 0.6, opacity: 0.74 },
  system: { x: -360, y: 69, scale: 0.58, opacity: 0.96 },
};

// --- Artwork geometry -------------------------------------------------------

/** The grid: every line ends on the outer frame. */
export const heroGrid = { x: 560, y: 282, width: 144, height: 180 };
export const HERO_GRID_STEP = 18;

/**
 * "Spatial layers": three flat planes, one per kind of data (points, vectors,
 * raster). Each plane is a rhombus around its centre; the planes do not overlap,
 * so nothing has to be hidden behind another.
 */
export const heroLayerStack = { centre: { x: 775, y: 381 }, halfWidth: 93, halfHeight: 32, spacing: 70 };
const round = (value: number) => Math.round(value * 100) / 100;
const stackPlanes = [-1, 0, 1].map((step) => heroLayerStack.centre.y + step * heroLayerStack.spacing);
export const [pointPlaneY, vectorPlaneY, rasterPlaneY] = stackPlanes;

/**
 * A point on a plane. `u` runs along the edge that falls to the right and `v`
 * along the edge that falls to the left, both from the far corner (0..1).
 */
export function planePoint(centreY: number, u: number, v: number): Point {
  const { centre, halfWidth, halfHeight } = heroLayerStack;
  return {
    x: round(centre.x + halfWidth * (u - v)),
    y: round(centreY - halfHeight + halfHeight * (u + v)),
  };
}
const at = (centreY: number, u: number, v: number) => {
  const { x, y } = planePoint(centreY, u, v);
  return `${x} ${y}`;
};
const planeLine = (centreY: number, from: readonly [number, number], to: readonly [number, number]) =>
  `M${at(centreY, ...from)}L${at(centreY, ...to)}`;

// Each outline is two open halves so no single stroke is longer than the
// reveal can draw (see the dash lengths in useHeroTimeline).
export const layerOutlines = stackPlanes
  .map((y) => `M${at(y, 0, 1)}L${at(y, 0, 0)}L${at(y, 1, 0)}M${at(y, 0, 1)}L${at(y, 1, 1)}L${at(y, 1, 0)}`)
  .join("");

export const layerPoints = (
  [
    [0.2, 0.22], [0.44, 0.16], [0.72, 0.2], [0.3, 0.52], [0.56, 0.46], [0.8, 0.56], [0.46, 0.8],
  ] as const
).map(([u, v]) => planePoint(pointPlaneY, u, v));

// Four route stops, about 38 units apart, so their rings stay separate at
// overview size as well.
export const layerRoute = (
  [
    [0.2, 0.8], [0.3, 0.5], [0.675, 0.475], [0.775, 0.175],
  ] as const
).map(([u, v]) => planePoint(vectorPlaneY, u, v));
// A second feature crossing the route between two stops, like a road over a path.
const onVectorPlane = (dx: number, dy: number) => `${heroLayerStack.centre.x + dx} ${vectorPlaneY + dy}`;
export const layerBoundary = `M${onVectorPlane(-15, -19)}C${onVectorPlane(-7, -7)} ${onVectorPlane(5, 9)} ${onVectorPlane(15, 21)}`;

const RASTER_DIVISIONS = 4;
export const rasterGridLines = Array.from({ length: RASTER_DIVISIONS - 1 }, (_, index) => {
  const t = (index + 1) / RASTER_DIVISIONS;
  return planeLine(rasterPlaneY, [t, 0], [t, 1]) + planeLine(rasterPlaneY, [0, t], [1, t]);
}).join("");
const rasterCell = (column: number, row: number) => {
  const n = RASTER_DIVISIONS;
  return `M${at(rasterPlaneY, column / n, row / n)}L${at(rasterPlaneY, (column + 1) / n, row / n)}L${at(rasterPlaneY, (column + 1) / n, (row + 1) / n)}L${at(rasterPlaneY, column / n, (row + 1) / n)}Z`;
};
/** Filled raster cells: the outline of each, and whether it is the selected one. */
export const rasterCells = (
  [
    [0, 1, false], [1, 2, true], [2, 2, false], [3, 0, false],
  ] as const
).map(([column, row, accent]) => ({ d: rasterCell(column, row), accent }));

/** Table rows: a checkbox and two value lines; the third row is the selected one. */
export const heroDataRows = [
  { y: 298, lines: [72, 44] },
  { y: 330, lines: [58, 36] },
  { y: 362, lines: [72, 50], selected: true },
  { y: 394, lines: [64, 30] },
  { y: 426, lines: [50, 40] },
] as const;

/** The system window: two sidebars of equal width around a map pane. */
export const HERO_SYSTEM_HEADER = 32;
export const HERO_SYSTEM_SIDEBAR = 56;
export const heroSystemPane = {
  x: heroSystemFrame.x + HERO_SYSTEM_SIDEBAR,
  y: heroSystemFrame.y + HERO_SYSTEM_HEADER,
  width: heroSystemFrame.width - HERO_SYSTEM_SIDEBAR * 2,
  height: heroSystemFrame.height - HERO_SYSTEM_HEADER,
};
const SYSTEM_ROW_LINES = [18, 14, 18, 11, 16, 13, 18];
/** Sidebar rows; every line ends 8 units before the pane or the frame. */
export const heroSystemRows = SYSTEM_ROW_LINES.map((line, index) => ({
  y: 294 + index * 33,
  left: { line, selected: index === 2 },
  right: { line: SYSTEM_ROW_LINES[(index + 2) % SYSTEM_ROW_LINES.length], selected: index === 1 || index === 4 },
}));

// Bounds and reference centers belong to the artwork. Overview connectors use
// the exact same translations/scales as the animation, including on mobile.
const bounds = {
  coordinate: { x: 66, y: 310, width: 124, height: 124 },
  points: { x: 273, y: 255, width: 236, height: 234 },
  grid: heroGrid,
  layers: {
    x: heroLayerStack.centre.x - heroLayerStack.halfWidth,
    y: heroLayerStack.centre.y - heroLayerStack.spacing - heroLayerStack.halfHeight,
    width: heroLayerStack.halfWidth * 2,
    height: (heroLayerStack.spacing + heroLayerStack.halfHeight) * 2,
  },
  data: heroDataFrame,
  model: { x: 942, y: 264, width: 162, height: 197 },
  system: heroSystemFrame,
};
/**
 * Horizontal extent of every symbol while the system window is on stage: the
 * six earlier symbols in their history places and the window itself.
 */
export function historyExtents() {
  return stateLayouts.map((state, index) => {
    const active = index === stateLayouts.length - 1;
    const scale = active ? state.activeScale : state.historyScale;
    const shift = active ? state.activeX : state.historyX;
    const box = bounds[state.key];
    const left = shift + state.origin[0] + (box.x - state.origin[0]) * scale;
    return { key: state.key, left, right: left + box.width * scale };
  });
}
export function overviewAnchors(mobile: boolean) {
  return stateLayouts.map((state) => {
    const layout = mobile
      ? mobileOverviewLayouts[state.key]
      : { x: state.overviewX, y: stateLayouts[0].origin[1] - state.origin[1], scale: state.overviewScale };
    const transform = {
      x: layout.x + state.origin[0] * (1 - layout.scale),
      y: layout.y + state.origin[1] * (1 - layout.scale),
      scaleX: layout.scale,
      scaleY: layout.scale,
    };
    const left = transformPoint({ ...rectangleAnchor(bounds[state.key], "left"), y: state.origin[1] }, transform);
    const right = transformPoint({ ...rectangleAnchor(bounds[state.key], "right"), y: state.origin[1] }, transform);
    const top = transformPoint(rectangleAnchor(bounds[state.key], "top"), transform);
    const bottom = transformPoint(rectangleAnchor(bounds[state.key], "bottom"), transform);
    return { left, right, top, bottom };
  });
}

/** Clear space kept between a symbol and the connector that leaves or reaches it. */
export const OVERVIEW_ARROW_GAP = 12;
const ARROW_HEAD = { length: 7, halfWidth: 4 };

/** The points each overview connector runs through; the last one carries the chevron. */
export const overviewArrowPoints = (mobile: boolean): Point[][] => {
  const anchors = overviewAnchors(mobile);
  const gap = OVERVIEW_ARROW_GAP;
  return anchors.slice(0, -1).map((from, index) => {
    const to = anchors[index + 1];
    const start = { x: from.right.x + gap, y: from.right.y };
    if (mobile && index === 3) {
      const turnX = start.x + 24;
      // The return run sits midway between the two rows of symbols, so it does
      // not read as a second edge of the window below it.
      const firstRowBottom = Math.max(...anchors.slice(0, 4).map((anchor) => anchor.bottom.y));
      const secondRowTop = Math.min(...anchors.slice(4).map((anchor) => anchor.top.y));
      const turnY = (firstRowBottom + secondRowTop) / 2;
      return [
        start,
        { x: turnX, y: start.y },
        { x: turnX, y: turnY },
        { x: to.top.x, y: turnY },
        { x: to.top.x, y: to.top.y - gap },
      ];
    }
    return [start, { x: to.left.x - gap, y: to.left.y }];
  });
};

export const overviewArrows = (mobile: boolean) =>
  overviewArrowPoints(mobile).map((points) =>
    points.length === 2
      ? arrowPath({ start: points[0], end: points[1] }, ARROW_HEAD.length, ARROW_HEAD.halfWidth)
      : polylineArrowPath(points, ARROW_HEAD.length, ARROW_HEAD.halfWidth),
  );
