import { polylineArrowPath } from "../../geometry/geometry.ts";
import type { XY } from "../../geometry/polygon.ts";
import { clampProgress, drawOffset, leg, mix, round, type SceneModel } from "../progress.ts";

// Scene 07. Four drawn examples, a classifier symbol, and two groups. The same
// four tiles line up, pass the classifier one at a time, leave on one of two
// paths and settle in their group. The sorting is drawn by hand: it is not a
// model's prediction.

export type ExampleGroup = "car" | "not-car";
export type ExampleKind = "hatchback" | "saloon" | "bicycle" | "tree";

/** Size of an example tile, around its centre. */
export const TILE = { width: 84, height: 72 } as const;

export const CLASSIFIER = { x: 262, y: 118, width: 92, height: 140 } as const;
/** The line the examples travel in on: the classifier's middle. */
export const AXIS = CLASSIFIER.y + CLASSIFIER.height / 2;
const CENTRE: XY = [CLASSIFIER.x + CLASSIFIER.width / 2, AXIS];

/** The two groups, placed alike above and below the axis. */
export const groupBoxes: Readonly<Record<ExampleGroup, { x: number; y: number; width: number; height: number }>> = {
  car: { x: 470, y: 30, width: 230, height: 140 },
  "not-car": { x: 470, y: 206, width: 230, height: 140 },
};

/** A tile's place in its group: the first one to arrive goes to the far place, the second to the near one. */
const slot = (group: ExampleGroup, rank: 0 | 1): XY => {
  const box = groupBoxes[group];
  return [box.x + 62 + (rank === 0 ? 106 : 0), box.y + box.height / 2 + 8];
};

/**
 * The four examples: what each drawing shows, where it starts, the group it
 * belongs to, and its place in the line that forms in front of the classifier
 * (0 goes first). The nearest tile goes first, so no tile has to pass another.
 */
export const examples: readonly { id: string; kind: ExampleKind; group: ExampleGroup; start: XY; order: 0 | 1 | 2 | 3 }[] = [
  { id: "example-0", kind: "hatchback", group: "car", start: [78, 138], order: 2 },
  { id: "example-1", kind: "tree", group: "not-car", start: [170, 138], order: 0 },
  { id: "example-2", kind: "bicycle", group: "not-car", start: [78, 238], order: 3 },
  { id: "example-3", kind: "saloon", group: "car", start: [170, 238], order: 1 },
];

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
const TURN_X = 404;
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

/** Places in the line on the axis, by order: the first is inside the classifier. */
const QUEUE_X = [CENTRE[0], 222, 150, 78] as const;

/** A point of a tile's route, with the size and strength the tile has there. */
interface Waypoint { at: XY; scale: number; opacity: number }

interface Route {
  points: readonly Waypoint[];
  /** Distance along the route to each point. */
  lengths: readonly number[];
  /** The points the tile rests at on the four stops. */
  stations: readonly [number, number, number, number];
}

const INSIDE = { scale: 0.45, opacity: 0.3 };
const QUEUED = { scale: 0.6, opacity: 1 };
const WAITING = { scale: 0.5, opacity: 1 };

/**
 * A tile's route: from its start to its place in the line, through the
 * classifier, out on its group's path to a waiting place, and on to its place
 * in the group. The first tile of a group waits on the corner where the path
 * turns towards the group and the second a step behind it, so the end of each
 * path and its arrowhead stay in view.
 */
function routeOf(index: number): Route {
  const example = examples[index];
  const rank = rankInGroup(index);
  const [exitX, exitY] = exits[example.group];
  const entryY = entry(example.group)[1];
  const points: Waypoint[] = [{ at: example.start, scale: 1, opacity: 1 }];
  if (example.order > 0) {
    const place: XY = [QUEUE_X[example.order], AXIS];
    // A tile from the far column first moves along its own row and then joins the line, so it never cuts across its neighbour.
    if (example.order >= 2 && place[0] !== example.start[0]) points.push({ at: [place[0], example.start[1]], ...QUEUED });
    points.push({ at: place, ...QUEUED });
  }
  const line = points.length;
  points.push({ at: CENTRE, ...INSIDE });
  // In the line a tile rests at its place; the first one rests inside the classifier.
  const queued = example.order > 0 ? line - 1 : line;
  points.push({ at: [exitX, exitY], scale: 0.55, opacity: 1 });
  let waiting: number;
  if (rank === 0) {
    points.push({ at: [TURN_X, exitY], ...WAITING }, { at: [TURN_X, entryY], ...WAITING });
    waiting = points.length - 1;
  } else {
    points.push({ at: [TURN_X - 24, exitY], ...WAITING });
    waiting = points.length - 1;
    points.push({ at: [TURN_X, exitY], ...WAITING }, { at: [TURN_X, entryY], ...WAITING });
  }
  points.push({ at: targetOf(index), scale: 1, opacity: 1 });
  const lengths = points.map((_, point) => points.slice(1, point + 1)
    .reduce((sum, item, step) => sum + Math.hypot(item.at[0] - points[step].at[0], item.at[1] - points[step].at[1]), 0));
  return { points, lengths, stations: [0, queued, waiting, points.length - 1] };
}

const routes = examples.map((_, index) => routeOf(index));

/** The tile at a distance along its route. */
function along(route: Route, distance: number): { x: number; y: number; scale: number; opacity: number } {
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
    opacity: round(mix(from.opacity, to.opacity, t)),
  };
}

/**
 * The part of each move a tile is in motion for, by its order in the line.
 * Tiles move one after another: a tile sets off once the one ahead of it has
 * made room, so two tiles never share a place.
 */
const windows: readonly (readonly (readonly [number, number])[])[] = [
  [[0, 0.3], [0.15, 0.5], [0.35, 0.7], [0.7, 1]],
  [[0, 0.4], [0.1, 0.6], [0.3, 0.8], [0.5, 1]],
];
/** Into the groups, the first tile of each group leads and the second follows. */
const settleWindows: readonly (readonly [number, number])[] = [[0, 0.7], [0.3, 1]];

const smooth = (t: number) => t * t * (3 - 2 * t);
// Like `leg`, every move starts a little after its stop and ends a little before the next one.
const REST = 0.09;

/** Where a tile is at a progress value, with its size and strength. */
export function tileAt(index: number, progress: number): { x: number; y: number; scale: number; opacity: number } {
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

/** Stops: four examples, through the classifier, two paths, two groups. */
export const classifierModel: SceneModel = (progress) => {
  const line = leg(progress, 0);
  const split = leg(progress, 1);
  const settle = leg(progress, 2);
  const frame: Record<string, Record<string, string | number>> = {
    "path-in": { "stroke-dashoffset": drawOffset(line), opacity: line > 0 ? 1 : 0 },
    "path-out": { "stroke-dashoffset": drawOffset(split), opacity: split > 0 ? 1 : 0 },
    groups: { opacity: 0.45 + 0.55 * settle },
    // The examples' name recedes once they have left their starting places.
    "label-examples": { opacity: 1 - 0.6 * line },
    "key-groups": { opacity: 0.35 + 0.65 * settle },
  };
  examples.forEach((example, index) => {
    const tile = tileAt(index, progress);
    frame[example.id] = { transform: `translate(${tile.x} ${tile.y}) scale(${tile.scale})`, opacity: tile.opacity };
  });
  return frame;
};
