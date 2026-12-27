import { linePath, pointInPolygon, polygonPath, polygonsIntersect, rotate, type XY } from "../../geometry/polygon.ts";

// One invented valley, shared by the three SE4G scenes: a river, two roads,
// municipal boundaries, one highlighted venue, a small town and a schematic
// flood-scenario extent. Nothing is traced from a map of a real place, and the
// extent is drawn by hand. Coordinates are those of the regional view
// (720 x 420); the town views are the same coordinates, enlarged.

export const VALLEY_SIZE = { width: 720, height: 420 } as const;

/** Points along a smooth line through the given points (Catmull-Rom, with its end points repeated). */
export function smoothLine(points: readonly XY[], perSegment = 8): XY[] {
  const out: XY[] = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    for (let step = 0; step < perSegment; step += 1) {
      const t = step / perSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** The river, from the head of the valley in the north-west to its mouth in the south-east. */
export const river = smoothLine([[120, 24], [204, 108], [284, 150], [352, 222], [452, 262], [520, 330], [612, 396]]);

/** A point beside the river: `offset` units to the north-east bank (positive) or the south-west bank (negative). */
function beside(index: number, offset: number): { at: XY; turn: number } {
  const [x, y] = river[index];
  const [ax, ay] = river[Math.max(0, index - 1)];
  const [bx, by] = river[Math.min(river.length - 1, index + 1)];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  // The river runs south-east, so this normal points to its north-east bank.
  const nx = (by - ay) / length;
  const ny = -(bx - ax) / length;
  return { at: [x + nx * offset, y + ny * offset], turn: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI };
}

/** The valley road follows the river on its north-east bank; a side road crosses the river in the town. */
const ROAD_OFFSET = 40;
export const mainRoad = smoothLine(
  [1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 45].map((index) => beside(index, ROAD_OFFSET).at),
  4,
);
const BRIDGE = 25;
export const sideRoad = smoothLine([
  beside(BRIDGE, 132).at, beside(BRIDGE, ROAD_OFFSET).at, river[BRIDGE], beside(BRIDGE - 1, -44).at, beside(BRIDGE - 5, -96).at,
], 6);

/** Hillside form lines on both flanks: they say "valley", nothing more. */
export const formLines: readonly XY[][] = [
  smoothLine([[66, 138], [150, 150], [228, 232]], 6),
  smoothLine([[58, 204], [136, 214], [206, 292]], 6),
  smoothLine([[84, 286], [150, 296], [204, 356]], 6),
  smoothLine([[360, 56], [470, 116], [596, 124]], 6),
  smoothLine([[430, 48], [540, 88], [660, 104]], 6),
  smoothLine([[560, 196], [630, 236], [690, 248]], 6),
];

/** The outline of the region and the municipality in its middle, with the four lines that divide the rest. */
export const regionOutline: readonly XY[] = [
  [58, 66], [246, 30], [470, 40], [662, 92], [692, 262], [612, 396], [382, 404], [170, 372], [48, 244],
];
export const municipality: readonly XY[] = [
  [262, 116], [408, 96], [514, 152], [566, 268], [520, 330], [404, 352], [258, 324], [206, 218],
];
export const otherBoundaries: readonly XY[][] = [
  [[262, 116], [246, 30]],
  [[514, 152], [662, 92]],
  [[404, 352], [382, 404]],
  [[206, 218], [48, 244]],
];

/** The venue the scenes follow, on the south-west bank of the town, and two more elsewhere in the region. */
export const venue: XY = beside(BRIDGE - 5, -96).at.map(Math.round) as unknown as XY;
export const otherVenues: readonly XY[] = [[136, 172], [598, 188]];

export interface Building {
  id: string;
  centre: XY;
  outline: readonly XY[];
}

function building(id: string, [x, y]: XY, turn: number, width = 20, depth = 13): Building {
  const corners: XY[] = [
    [x - width / 2, y - depth / 2], [x + width / 2, y - depth / 2],
    [x + width / 2, y + depth / 2], [x - width / 2, y + depth / 2],
  ];
  return { id, centre: [Math.round(x * 100) / 100, Math.round(y * 100) / 100], outline: corners.map((corner) => rotate(corner, turn, [x, y])) };
}

/** A building that stands beside the river and is turned with it. */
const riverside = (id: string, index: number, offset: number, width?: number) => {
  const { at, turn } = beside(index, offset);
  return building(id, at, turn, width);
};

/**
 * The town: a row between river and road, a second row behind the road, and a
 * row on the opposite bank. Four more buildings stand in other municipalities,
 * each either wholly inside or wholly outside every map frame that is drawn
 * (region, town and the indicator example's window): a building cut by a frame
 * edge reads as a stray mark.
 */
export const buildings: readonly Building[] = [
  riverside("b01", 18, 18, 22),
  riverside("b02", 21, 18),
  riverside("b03", 24, 19, 24),
  riverside("b04", 28, 18),
  riverside("b05", 31, 18, 22),
  riverside("b06", 34, 19),
  riverside("b07", 19, 62),
  riverside("b08", 22, 64, 24),
  riverside("b09", 30, 62),
  riverside("b10", 17, -24),
  riverside("b11", 20, -24, 22),
  riverside("b12", 23, -24),
  riverside("b13", 27, -25, 24),
  riverside("b14", 30, -25),
  building("b15", [164, 128], 42),
  building("b16", [122, 300], 20),
  building("b17", [606, 152], 28),
  riverside("b18", 43, 20),
];

/** Half-width of the schematic flood-scenario extent along the town reach of the river. */
const extentHalfWidths = [0, 11, 20, 21, 19, 21, 23, 21, 22, 20, 16, 12, 9, 5, 0];
/** The river sample the extent starts at: just above the town. */
const EXTENT_START = 15;

/**
 * The schematic extent: a band along the river through the town, wider in
 * some places than in others. It is drawn, not modelled.
 */
export const scenarioExtent: readonly XY[] = (() => {
  const reach = river.slice(EXTENT_START, EXTENT_START + extentHalfWidths.length);
  const left: XY[] = [];
  const right: XY[] = [];
  reach.forEach(([x, y], index) => {
    const [ax, ay] = reach[Math.max(0, index - 1)];
    const [bx, by] = reach[Math.min(reach.length - 1, index + 1)];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / length;
    const ny = (bx - ax) / length;
    const half = extentHalfWidths[index];
    left.push([x + nx * half, y + ny * half]);
    right.push([x - nx * half, y - ny * half]);
  });
  return [...left, ...right.reverse().slice(1, -1)];
})();

/**
 * The rule every scene uses: a building is marked when its footprint and the
 * scenario extent share any area. Contact along an edge alone does not count.
 */
export const intersectsExtent = (item: Building) => polygonsIntersect(item.outline, scenarioExtent);
export const buildingsInExtent = buildings.filter(intersectsExtent).map((item) => item.id);

/** The buildings of the selected municipality: those whose centre lies inside its boundary. */
export const inMunicipality = (item: Building) => pointInPolygon(item.centre, municipality);
export const municipalityBuildings = buildings.filter(inMunicipality).map((item) => item.id);

/** A view of the valley: the point shown at the middle of a window, and the enlargement. */
export interface ValleyView {
  focus: XY;
  scale: number;
}

export const regionView: ValleyView = { focus: [360, 210], scale: 1 };
/** The town at close range: the view 2A arrives at, and the one 2C compares layers in. */
export const townView: ValleyView = { focus: [372, 214], scale: 1.9 };

/** SVG transform that shows a view in a window centred on `centre`. */
export function viewTransform(view: ValleyView, centre: XY = [360, 210]): string {
  const x = Math.round((centre[0] - view.focus[0] * view.scale) * 100) / 100;
  const y = Math.round((centre[1] - view.focus[1] * view.scale) * 100) / 100;
  return `translate(${x} ${y}) scale(${Math.round(view.scale * 1000) / 1000})`;
}

/** Where a valley point falls on the stage in a view. */
export function onStage([x, y]: XY, view: ValleyView, centre: XY = [360, 210]): XY {
  return [centre[0] + (x - view.focus[0]) * view.scale, centre[1] + (y - view.focus[1]) * view.scale];
}

export const valleyPaths = {
  river: linePath(river),
  mainRoad: linePath(mainRoad),
  sideRoad: linePath(sideRoad),
  formLines: formLines.map(linePath).join(""),
  region: polygonPath(regionOutline),
  municipality: polygonPath(municipality),
  otherBoundaries: otherBoundaries.map(linePath).join(""),
  extent: polygonPath(scenarioExtent),
  buildings: buildings.map((item) => ({ id: item.id, d: polygonPath(item.outline) })),
};
