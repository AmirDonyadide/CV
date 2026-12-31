import { polylineArrowPath } from "../../geometry/geometry.ts";
import type { XY } from "../../geometry/polygon.ts";
import { clampProgress, drawOffset, leg, mix, round, type SceneModel } from "../progress.ts";

// Scene 07. Four drawn examples, a classifier symbol, and two groups. The same
// four tiles join the line into the classifier, pass it one at a time, leave
// on one of two paths and settle in their group. The classifier is drawn over
// the tiles: a tile goes in at one side and comes out at the other, and is
// never seen lying on the symbol. The sorting is drawn by hand: it is not a
// model's prediction.

export type ExampleGroup = "car" | "not-car";
export type ExampleKind = "hatchback" | "saloon" | "bicycle" | "tree";

/** Size of an example tile, around its centre. */
export const TILE = { width: 84, height: 72 } as const;
/** Size of a tile on its way; it is full size at its start and in its group. */
export const MOVING = 0.55;

export const CLASSIFIER = { x: 262, y: 118, width: 92, height: 140 } as const;
/** The line the examples travel in on: the classifier's middle. */
export const AXIS = CLASSIFIER.y + CLASSIFIER.height / 2;

/** The two groups, placed alike above and below the axis. */
export const groupBoxes: Readonly<Record<ExampleGroup, { x: number; y: number; width: number; height: number }>> = {
  car: { x: 486, y: 30, width: 214, height: 140 },
  "not-car": { x: 486, y: 206, width: 214, height: 140 },
};

/** A tile's place in its group: the first one to arrive goes to the far place, the second to the near one. */
const slot = (group: ExampleGroup, rank: 0 | 1): XY => {
  const box = groupBoxes[group];
  return [box.x + 58 + (rank === 0 ? 98 : 0), box.y + box.height / 2 + 8];
};

/**
 * The examples start in two rows, one above and one below the line. The rows
 * leave room between them for a tile on its way, so a tile can come onto the
 * line while its neighbours are still in place.
 */
const ROW_OFFSET = 60;
const ROWS = [AXIS - ROW_OFFSET, AXIS + ROW_OFFSET] as const;
const COLUMNS = [78, 170] as const;

/**
 * The four examples: what each drawing shows, where it starts, the group it
 * belongs to, and its place in the line that forms in front of the classifier
 * (0 goes first). The nearest tile goes first, so no tile has to pass another.
 */
export const examples: readonly { id: string; kind: ExampleKind; group: ExampleGroup; start: XY; order: 0 | 1 | 2 | 3 }[] = [
  { id: "example-0", kind: "hatchback", group: "car", start: [COLUMNS[0], ROWS[0]], order: 2 },
  { id: "example-1", kind: "tree", group: "not-car", start: [COLUMNS[1], ROWS[0]], order: 0 },
  { id: "example-2", kind: "bicycle", group: "not-car", start: [COLUMNS[0], ROWS[1]], order: 3 },
  { id: "example-3", kind: "saloon", group: "car", start: [COLUMNS[1], ROWS[1]], order: 1 },
];
/** Where the name of the examples stands: under their lower row. */
export const examplesLabelAt: XY = [COLUMNS[0] - TILE.width / 2, ROWS[1] + TILE.height / 2 + 24];

/** 0 for the first example of its group to pass the classifier, 1 for the second. */
export const rankInGroup = (index: number): 0 | 1 =>
  (examples.some((other) => other.group === examples[index].group && other.order < examples[index].order) ? 1 : 0);

/** Where each example comes to rest: its place in its own group. */
export const targetOf = (index: number): XY => slot(examples[index].group, rankInGroup(index));

/** Where the two outgoing paths leave the classifier, and where they turn towards a group. */
const exits: Readonly<Record<ExampleGroup, XY>> = {
  car: [CLASSIFIER.x + CLASSIFIER.width, CLASSIFIER.y + 36],
  "not-car": [CLASSIFIER.x + CLASSIFIER.width, CLASSIFIER.y + CLASSIFIER.height - 36],
};
/**
 * The paths turn far enough from the classifier for a tile to wait on either
 * side of the turn: the one on the corner then stands clear of the
 * classifier's name, which is longest in Italian and on a narrow stage.
 */
const TURN_X = 428;
const entry = (group: ExampleGroup): XY => [groupBoxes[group].x, groupBoxes[group].y + groupBoxes[group].height / 2];

export const inputPath = polylineArrowPath([{ x: 36, y: AXIS }, { x: CLASSIFIER.x - 8, y: AXIS }], 7, 4);
export const outputPaths: Readonly<Record<ExampleGroup, string>> = {
  car: outputPath("car"),
  "not-car": outputPath("not-car"),
};
function outputPath(group: ExampleGroup): string {
  return polylineArrowPath([
    { x: exits[group][0] + 8, y: exits[group][1] },
    { x: TURN_X, y: exits[group][1] },
    { x: TURN_X, y: entry(group)[1] },
    { x: entry(group)[0] - 8, y: entry(group)[1] },
  ], 7, 4);
}

/**
 * Places in the line on the axis, by order. The first tile stands in the
 * classifier's entrance, half of it already behind the box; the others follow
 * at equal distances. No place lies behind the column its tile starts in, so
 * every tile moves along the line towards the classifier.
 */
const ENTRANCE_X = CLASSIFIER.x;
const PITCH = 57;
const QUEUE_X = [ENTRANCE_X, ENTRANCE_X - PITCH, ENTRANCE_X - 2 * PITCH, ENTRANCE_X - 3 * PITCH] as const;

/**
 * Behind the classifier a tile changes from the line to its group's exit. It
 * does so between these two points, where the box covers all of it, so a tile
 * is seen going in and coming out level.
 */
const HIDDEN_IN = CLASSIFIER.x + (TILE.width / 2) * MOVING + 1;
const HIDDEN_OUT = CLASSIFIER.x + CLASSIFIER.width - (TILE.width / 2) * MOVING - 1;

/** A point of a tile's route, with the size the tile has there. */
interface Waypoint { at: XY; scale: number }

interface Route {
  points: readonly Waypoint[];
  /** Distance along the route to each point. */
  lengths: readonly number[];
  /** The points the tile rests at on the four stops. */
  stations: readonly [number, number, number, number];
}

/**
 * A tile's route: from its start onto the line and along it to its place,
 * through the classifier, out on its group's path to a waiting place, and on
 * to its place in the group. The first tile of a group waits on the corner
 * where the path turns towards the group and the second halfway between the
 * classifier and the turn, so the end of each path and its arrowhead stay in
 * view.
 */
function routeOf(index: number): Route {
  const example = examples[index];
  const rank = rankInGroup(index);
  const [exitX, exitY] = exits[example.group];
  const entryY = entry(example.group)[1];
  const points: Waypoint[] = [
    { at: example.start, scale: 1 },
    // Onto the line in its own column, then along the line to its place.
    { at: [example.start[0], AXIS], scale: MOVING },
    { at: [QUEUE_X[example.order], AXIS], scale: MOVING },
  ];
  const queued = points.length - 1;
  // Behind the classifier: in on the line, across to its group's exit, and out level with the path.
  points.push({ at: [HIDDEN_IN, AXIS], scale: MOVING }, { at: [HIDDEN_OUT, exitY], scale: MOVING }, { at: [exitX, exitY], scale: MOVING });
  let waiting: number;
  if (rank === 0) {
    points.push({ at: [TURN_X, exitY], scale: MOVING }, { at: [TURN_X, entryY], scale: MOVING });
    waiting = points.length - 1;
  } else {
    points.push({ at: [(exitX + TURN_X) / 2, exitY], scale: MOVING });
    waiting = points.length - 1;
    points.push({ at: [TURN_X, exitY], scale: MOVING }, { at: [TURN_X, entryY], scale: MOVING });
  }
  points.push({ at: targetOf(index), scale: 1 });
  const lengths = points.map((_, point) => points.slice(1, point + 1)
    .reduce((sum, item, step) => sum + Math.hypot(item.at[0] - points[step].at[0], item.at[1] - points[step].at[1]), 0));
  return { points, lengths, stations: [0, queued, waiting, points.length - 1] };
}

const routes = examples.map((_, index) => routeOf(index));

/** The tile at a distance along its route. */
function along(route: Route, distance: number): { x: number; y: number; scale: number } {
  const last = route.points.length - 1;
  const next = Math.max(1, Math.min(last, route.lengths.findIndex((length) => length >= distance)));
  const from = route.points[next - 1];
  const to = route.points[next];
  const span = route.lengths[next] - route.lengths[next - 1];
  const t = span > 0 ? Math.min(1, Math.max(0, (distance - route.lengths[next - 1]) / span)) : 1;
  return {
    x: round(mix(from.at[0], to.at[0], t)),
    y: round(mix(from.at[1], to.at[1], t)),
    scale: round(mix(from.scale, to.scale, t)),
  };
}

/**
 * The part of each move a tile is in motion for, by its order in the line.
 * Tiles move one after another: a tile sets off once the one ahead of it has
 * made room, so two tiles never share a place. Onto the line, a tile comes
 * in only when the one before it has moved on past its column.
 */
const windows: readonly (readonly (readonly [number, number])[])[] = [
  [[0, 0.34], [0.26, 0.58], [0.4, 0.74], [0.72, 1]],
  [[0, 0.4], [0.1, 0.6], [0.3, 0.8], [0.5, 1]],
];
/** Into the groups, the first tile of each group leads and the second follows. */
const settleWindows: readonly (readonly [number, number])[] = [[0, 0.7], [0.3, 1]];

const smooth = (t: number) => t * t * (3 - 2 * t);
// Like `leg`, every move starts a little after its stop and ends a little before the next one.
const REST = 0.09;

/** Where a tile is at a progress value, with its size. */
export function tileAt(index: number, progress: number): { x: number; y: number; scale: number } {
  const route = routes[index];
  const stage = clampProgress(progress) * 3;
  const move = Math.min(2, Math.floor(stage));
  const within = Math.min(1, Math.max(0, (stage - move - REST) / (1 - 2 * REST)));
  const [from, to] = move === 2 ? settleWindows[rankInGroup(index)] : windows[move][examples[index].order];
  const local = smooth(Math.min(1, Math.max(0, (within - from) / (to - from))));
  const start = route.lengths[route.stations[move]];
  const end = route.lengths[route.stations[move + 1]];
  return along(route, mix(start, end, local));
}

/** How many examples of a group have come to rest in it. */
export const arrivedIn = (group: ExampleGroup, progress: number) => examples.filter((example, index) => {
  if (example.group !== group) return false;
  const [tile, target] = [tileAt(index, progress), targetOf(index)];
  return Math.hypot(tile.x - target[0], tile.y - target[1]) < 0.5;
}).length;

/** Stops: four examples, through the classifier, two paths, two groups. */
export const classifierModel: SceneModel = (progress) => {
  const line = leg(progress, 0);
  const split = leg(progress, 1);
  const settle = leg(progress, 2);
  const frame: Record<string, Record<string, string | number>> = {
    "path-in": { "stroke-dashoffset": drawOffset(line), opacity: line > 0 ? 1 : 0 },
    "path-out": { "stroke-dashoffset": drawOffset(split), opacity: split > 0 ? 1 : 0 },
    groups: { opacity: 0.45 + 0.55 * settle },
    // The examples' name recedes a little once they have left their starting places. It can still be read.
    "label-examples": { opacity: 1 - 0.16 * line },
    "key-groups": { "--lit": settle },
    "count-car": { text: String(arrivedIn("car", progress)) },
    "count-not-car": { text: String(arrivedIn("not-car", progress)) },
  };
  examples.forEach((example, index) => {
    const tile = tileAt(index, progress);
    frame[example.id] = { transform: `translate(${tile.x} ${tile.y}) scale(${tile.scale})` };
  });
  return frame;
};
