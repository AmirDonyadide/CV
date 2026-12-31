import { contourLines } from "../../geometry/contours.ts";
import { polygonPath, type XY } from "../../geometry/polygon.ts";

// The valley: one schematic, invented place. It is drawn on a plan (x to the right, y towards the
// viewer) and shown under a camera that tips over: seen from above the plan is nearly as tall as it
// is wide, and lying down it is flatter. A height stands straight up on the page. So every thing on
// the ground is a fixed path under one transform, and only the mountains bend while they rise.

/** Height of the plan on the page, per unit, at the start of the story and when the block lies flat. */
export const PLAN_TALL = 0.81;
export const PLAN_FLAT = 0.573;
/** The block of land is a square standing on its corner. */
export const LAND = { halfWidth: 367, halfDepth: 300, thickness: 22 } as const;

type Place = readonly [x: number, y: number, z: number];

const tenth = (value: number) => Math.round(value * 10) / 10;
const lineOf = (points: readonly XY[]) => points.map(([x, y], index) => `${index ? "L" : "M"}${tenth(x)} ${tenth(y)}`).join("");
const areaOf = (points: readonly XY[]) => polygonPath(points.map(([x, y]): XY => [tenth(x), tenth(y)]));

/** A point of the plan as it stands on the page once the block lies flat and the mountains have risen. */
export const onLand = (x: number, y: number, z = 0): XY => [x, y * PLAN_FLAT - z];

/** A smooth curve through points of any dimension (Catmull-Rom), `steps` pieces between two of them. */
function curve<P extends readonly number[]>(points: readonly P[], steps: number): P[] {
  const last = points.length - 1;
  const result: P[] = [];
  for (let index = 0; index < last; index += 1) {
    const [a, b, c, d] = [points[Math.max(0, index - 1)], points[index], points[index + 1], points[Math.min(last, index + 2)]];
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps;
      result.push(b.map((_, axis) => (
        b[axis] + 0.5 * t * (c[axis] - a[axis] + t * (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis] + t * (3 * (b[axis] - c[axis]) + d[axis] - a[axis])))
      )) as unknown as P);
    }
  }
  result.push(points[last]);
  return result;
}

// --- The river --------------------------------------------------------------------------------

/** Middle of the river and half its width, from the far corner to the near one and a little past both. */
export const riverCourse = curve<Place>([
  [6, -330, 15], [-2, -300, 15], [-16, -262, 15], [-33, -215, 16], [-36, -170, 17], [-28, -122, 18], [0, -82, 18], [36, -48, 18], [52, -12, 19],
  [36, 32, 19], [8, 78, 20], [0, 124, 20], [6, 172, 20], [2, 222, 19], [-6, 262, 18], [0, 300, 17], [6, 330, 17],
], 7);

/** A line along the river, `side` half widths from its middle: -1 and 1 are the banks. */
export function alongRiver(side: number): XY[] {
  return riverCourse.map(([x, y, half], index): XY => {
    const [ax, ay] = riverCourse[Math.max(0, index - 1)];
    const [bx, by] = riverCourse[Math.min(riverCourse.length - 1, index + 1)];
    const length = Math.hypot(bx - ax, by - ay);
    return [x + ((by - ay) / length) * half * side, y - ((bx - ax) / length) * half * side];
  });
}

const flat = (points: readonly XY[]) => points.map(([x, y]): XY => [x, y * PLAN_FLAT]);

/** Where a bank leaves the land over the near edge, as a distance from the near corner to the side. */
function shoreAtEdge(side: -1 | 1): number {
  const bank = alongRiver(side);
  for (let index = bank.length - 1; index > 0; index -= 1) {
    const over = ([x, y]: XY) => y / LAND.halfDepth + Math.abs(x) / LAND.halfWidth - 1;
    const [a, b] = [bank[index - 1], bank[index]];
    if (over(a) <= 0 && over(b) > 0) return a[0] + (b[0] - a[0]) * (over(a) / (over(a) - over(b)));
  }
  throw new Error("the river does not reach the near edge");
}
export const riverMouth = { left: shoreAtEdge(-1), right: shoreAtEdge(1) } as const;

/**
 * Small waves on the water, level on the page and never in a row: lines along the current read as the
 * lanes of a road. Under the bridge there are none.
 */
function ripples(): string {
  const across = [-0.35, 0.4, -0.05, 0.55, -0.55, 0.18];
  let path = "";
  for (let index = 11, count = 0; index < riverCourse.length - 9; index += 3, count += 1) {
    const [x, y, half] = riverCourse[index];
    if (y > 98 && y < 168) continue;
    // A short wave is a low one as well: otherwise it would look like a letter.
    const length = 3.9 + 1.2 * Math.sin(count * 2.3);
    const [left, top] = [x + across[count % across.length] * half - length, y * PLAN_FLAT];
    path += `M${tenth(left)} ${tenth(top)}q${tenth(length / 2)} ${tenth(length * -0.4)} ${tenth(length)} 0t${tenth(length)} 0`;
  }
  return path;
}

/** Contour lines of the plain: the valley's floor rises gently from the river to both sides. */
function lowland(): string {
  const step = 10;
  const middle = (planY: number) => {
    const next = riverCourse.findIndex(([, y]) => y >= planY);
    return riverCourse[Math.max(0, next)][0];
  };
  const [columns, rows] = [LAND.halfWidth / 5 + 2, LAND.halfDepth / 5 + 1].map(Math.ceil);
  const heights = Array.from({ length: rows }, (_, row) => {
    const planY = -LAND.halfDepth + row * step;
    const river = middle(planY);
    return Array.from({ length: columns }, (__, column) => {
      const planX = -LAND.halfWidth + column * step;
      return Math.abs(planX - river) / 46 + 0.42 * Math.sin(planX * 0.021 + 1.3) * Math.cos(planY * 0.019 - 0.4) + 0.24 * Math.sin((planX + planY) * 0.033);
    });
  });
  return [1.3, 2.35, 3.5, 4.75, 6.1].flatMap((level) => contourLines(heights, level))
    .filter((line) => line.length > 9)
    .map((line) => lineOf(simplify(line, 0.03).map(([column, row]): XY => [-LAND.halfWidth + column * step, (-LAND.halfDepth + row * step) * PLAN_FLAT])))
    .join("");
}

// --- The mountains ----------------------------------------------------------------------------

interface Summit {
  readonly at: XY;
  readonly height: number;
  /** How far the flanks reach down to the plain, across the page and towards the viewer. */
  readonly reach: XY;
  /** Ridges that run down from the summit: how many, how strong, and where the first one points (in degrees). */
  readonly ridges: readonly (readonly [count: number, strength: number, turn: number])[];
}

const RELIEF_STEP = 4;
/** What is taken off the ground of the relief, so that a mountain ends at a foot of its own. */
const FOOT = 3;
/** A summit is a small dome, not the point of a needle. */
const SUMMIT_ROUND = 0.07;

interface Terrain {
  readonly x: number;
  readonly y: number;
  readonly columns: number;
  readonly rows: number;
  /** Height at every node, below 0 outside the foot. */
  readonly heights: readonly (readonly number[])[];
  /** The summit itself, which lies between the nodes. */
  readonly peak: Place;
}

function terrain(x: number, y: number, columns: number, rows: number, summits: readonly Summit[]): Terrain {
  const heightAt = (planX: number, planY: number) => {
    // The ground is bent a little before it is measured, so that no two contour lines are copies of each other.
    const bentX = planX + 7 * Math.sin(planY / 29 + 0.9) + 2.6 * Math.sin((planX + planY) / 15);
    const bentY = planY + 6 * Math.sin(planX / 31 + 2.1) + 2.6 * Math.cos((planX - planY) / 17);
    let height = 0;
    for (const { at, height: top, reach, ridges } of summits) {
      const dx = (bentX - at[0]) / reach[0];
      const dy = (bentY - at[1]) / reach[1];
      const angle = Math.atan2(dy, dx);
      const spread = ridges.reduce((sum, [count, strength, turn]) => sum + strength * Math.cos(count * (angle - (turn * Math.PI) / 180)), 1);
      // Flanks that are steeper towards the top, and a soft join where two summits meet.
      const flank = top * Math.max(0, 1 - Math.hypot(dx, dy, SUMMIT_ROUND) / spread) ** 1.12;
      height = (height ** 2.4 + flank ** 2.4) ** (1 / 2.4);
    }
    return height - FOOT;
  };
  const heights = Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (__, column) => heightAt(x + column * RELIEF_STEP, y + row * RELIEF_STEP)));

  let peak: Place = [x, y, Number.NEGATIVE_INFINITY];
  heights.forEach((line, row) => line.forEach((height, column) => {
    if (height > peak[2]) peak = [x + column * RELIEF_STEP, y + row * RELIEF_STEP, height];
  }));
  // From the highest node on, uphill in ever smaller steps.
  for (let step = RELIEF_STEP / 2; step > 0.05; step /= 2) {
    for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step], [step, step], [-step, -step], [step, -step], [-step, step]]) {
      const height = heightAt(peak[0] + dx, peak[1] + dy);
      if (height > peak[2]) peak = [peak[0] + dx, peak[1] + dy, height];
    }
  }
  return { x, y, columns, rows, heights, peak };
}

/** The higher, steeper mountain to the left of the river, and the broader one to its right. */
const terrains: readonly Terrain[] = [
  terrain(-250, -204, 54, 52, [
    { at: [-122, -100], height: 122, reach: [76, 64], ridges: [[3, 0.07, 25], [2, 0.05, 95]] },
    { at: [-176, -78], height: 66, reach: [50, 46], ridges: [[3, 0.08, 80]] },
    { at: [-100, -56], height: 40, reach: [44, 38], ridges: [] },
  ]),
  terrain(2, -224, 58, 56, [
    { at: [98, -114], height: 100, reach: [72, 62], ridges: [[3, 0.07, 40], [2, 0.05, 5]] },
    { at: [152, -90], height: 62, reach: [52, 46], ridges: [[3, 0.08, 10]] },
    { at: [104, -74], height: 34, reach: [48, 44], ridges: [] },
  ]),
];

/** Height between two contour lines. Every third one is drawn stronger. */
const CONTOUR = 9;

interface Contour {
  readonly height: number;
  readonly strong: boolean;
  readonly points: readonly XY[];
}

/** Leaves out points that a straight line passes within `tolerance` of (Douglas-Peucker). */
function simplify(points: readonly XY[], tolerance: number): XY[] {
  if (points.length < 3) return [...points];
  const [a, b] = [points[0], points[points.length - 1]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0;
  let distance = 0;
  points.forEach(([x, y], index) => {
    const off = length < 1e-6 ? Math.hypot(x - a[0], y - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length;
    if (off > distance) [far, distance] = [index, off];
  });
  if (distance <= tolerance) return [a, b];
  return [...simplify(points.slice(0, far + 1), tolerance).slice(0, -1), ...simplify(points.slice(far), tolerance)];
}

function contoursOf({ x, y, heights }: Terrain): Contour[] {
  const top = Math.max(...heights.flat());
  const contours: Contour[] = [];
  for (let level = 0; level * CONTOUR < top - 1; level += 1) {
    const height = level * CONTOUR;
    for (const line of contourLines(heights, height)) {
      if (line.length < 5) continue;
      const half = Math.floor(line.length / 2);
      // A closed line has no ends to hold on to: it is simplified in two halves.
      const kept = [...simplify(line.slice(0, half + 1), 0.09).slice(0, -1), ...simplify(line.slice(half), 0.09)];
      contours.push({
        height,
        strong: level % 3 === 0,
        points: kept.map(([column, row]): XY => [x + column * RELIEF_STEP, y + row * RELIEF_STEP]),
      });
    }
  }
  return contours;
}

/** Width of the shortest piece of a contour line that is drawn, in units. */
const SHORTEST_RUN = 9;
/** How far a line may reach under the edge that hides it, and how deep a dip has to be to get an edge of its own. */
const HIDDEN = 0.7;
const DIP = 0.2;
const beyond = ([ax, ay]: XY, [bx, by]: XY): XY => [bx + (bx - ax) * 0.7, by + (by - ay) * 0.7];
/** An edge begins and ends between two columns of the relief: it is drawn most of a column further on at both ends. */
function reachOut(line: readonly XY[]): XY[] {
  return [beyond(line[1], line[0]), ...line, beyond(line[line.length - 2], line[line.length - 1])];
}
/** Heights from which a mountain is tinted one step lighter: each is one of the strong contour lines. */
const TINTS = [3 * CONTOUR, 9 * CONTOUR] as const;

/** The places furthest to the left and to the right that stand at `height`: between them the relief is followed column by column. */
function endsOf(contours: readonly Contour[], height: number): readonly [XY, XY] {
  const points = contours.filter((contour) => contour.height === height).flatMap((contour) => contour.points);
  return [points.reduce((a, b) => (b[0] < a[0] ? b : a)), points.reduce((a, b) => (b[0] > a[0] ? b : a))];
}

/** Front and back of the ground above `height` in every column of a relief, in plan units. */
function edgesAbove({ y, columns, rows, heights }: Terrain, height: number) {
  return Array.from({ length: columns }, (_, column) => {
    let back = Number.NaN;
    let front = Number.NaN;
    for (let row = 1; row < rows; row += 1) {
      const before = heights[row - 1][column] - height;
      const after = heights[row][column] - height;
      if (before < 0 === after < 0) continue;
      const cut = y + (row - 1 + before / (before - after)) * RELIEF_STEP;
      if (after >= 0 && Number.isNaN(back)) back = cut;
      if (after < 0) front = cut;
    }
    return { back, front };
  });
}

interface Mountain {
  readonly terrain: Terrain;
  readonly contours: readonly Contour[];
  /** The whole mountain first, then the ground above each tint. */
  readonly areas: readonly { readonly height: number; readonly edges: ReturnType<typeof edgesAbove>; readonly ends: readonly [XY, XY] }[];
}

export interface MountainFrame {
  /** Everything the mountain covers, and the parts of it above each tint. */
  body: string;
  tints: readonly string[];
  /** Its upper outline against what lies behind, and the edges of its own shoulders where they hide a part of it. */
  ridge: string;
  /** The contour lines that can be seen: every third one, and the rest. */
  strong: string;
  fine: string;
}

/**
 * One mountain at a height of the plan on the page (`tall`) and a share of its rise (`lift`).
 * Lines behind the mountain are left out the way they would be hidden: in every column of the
 * relief the ground is followed from the front to the back, and a point is seen only if nothing in
 * front of it reaches higher on the page.
 */
function drawMountain({ terrain: { x, y, columns, rows, heights, peak }, contours, areas }: Mountain, tall: number, lift: number): MountainFrame {
  // The highest place on the page (the smallest value) of all ground from a row to the front, by column.
  const cover = new Float64Array(columns * (rows + 1)).fill(Number.POSITIVE_INFINITY);
  for (let row = rows - 1; row >= 0; row -= 1) {
    const plan = (y + row * RELIEF_STEP) * tall;
    const line = heights[row];
    for (let column = 0; column < columns; column += 1) {
      const before = cover[(row + 1) * columns + column];
      const here = line[column] > 0 ? plan - line[column] * lift : before;
      cover[row * columns + column] = here < before ? here : before;
    }
  }
  /** How far a point of the ground lies behind what stands in front of it: up to 0 it is in full view. */
  const behind = (px: number, py: number, height: number) => {
    const [along, away] = [(px - x) / RELIEF_STEP, (py - y) / RELIEF_STEP];
    const column = Math.floor(along);
    const row = Math.min(Math.floor(away) + 1, rows) * columns;
    const [left, right] = [cover[row + column], cover[row + Math.min(column + 1, columns - 1)]];
    const hides = left === Number.POSITIVE_INFINITY || right === Number.POSITIVE_INFINITY ? Math.max(left, right) : left + (right - left) * (along - column);
    return py * tall - height * lift - hides;
  };

  const shapes = areas.map(({ height, edges, ends }) => {
    const [first, last] = ends.map(([px, py]): XY => [px, py * tall - height * lift]);
    const upper: XY[] = [first];
    const lower: XY[] = [];
    const summit: XY = [peak[0], peak[1] * tall - peak[2] * lift];
    edges.forEach(({ back, front }, column) => {
      if (Number.isNaN(front)) return;
      const before = upper[upper.length - 1];
      // The summit stands between two columns; it is only part of the outline once it stands above both.
      if (before[0] < summit[0] && x + column * RELIEF_STEP >= summit[0] && summit[1] < before[1]) upper.push(summit);
      let highest = back * tall - height * lift;
      for (let row = 0; row < rows; row += 1) {
        if (heights[row][column] >= height) highest = Math.min(highest, (y + row * RELIEF_STEP) * tall - heights[row][column] * lift);
      }
      upper.push([x + column * RELIEF_STEP, highest]);
      lower.push([x + column * RELIEF_STEP, front * tall - height * lift]);
    });
    upper.push(last);
    return { upper, lower };
  });

  // A shoulder that hides a dip behind it has an edge there: in every column, the highest ground on
  // the page before the dip. Edges of neighbouring columns make one line.
  const edges: XY[][] = [];
  for (let column = 0; column < columns; column += 1) {
    const along = x + column * RELIEF_STEP;
    let depth = 0;
    for (let row = rows - 1; row >= 0; row -= 1) {
      const height = heights[row][column];
      if (height <= 0) continue;
      const edge = cover[(row + 1) * columns + column];
      const under = (y + row * RELIEF_STEP) * tall - height * lift - edge;
      if (under > 0) depth = Math.max(depth, under);
      else {
        if (depth > DIP) {
          const line = edges.find((other) => other[other.length - 1][0] === along - RELIEF_STEP && Math.abs(other[other.length - 1][1] - edge) < 9);
          if (line) line.push([along, edge]);
          else edges.push([[along, edge]]);
        }
        depth = 0;
      }
    }
  }

  const seen = { strong: "", fine: "" };
  for (const { height, strong, points } of contours) {
    let path = "";
    let run: XY[] = [];
    let wasOpen = false;
    // What is left of a line between two hidden parts has to be long enough to be read as a line.
    const finish = () => {
      const across = run.map(([along]) => along);
      if (run.length > 1 && Math.max(...across) - Math.min(...across) > SHORTEST_RUN) path += lineOf(run);
      run = [];
    };
    points.forEach((point, index) => {
      const open = behind(...point, height) <= HIDDEN;
      const before = points[index - 1];
      if (before && open !== wasOpen) {
        // The line ends exactly where it goes behind the edge, not at its last point before it.
        let [shown, gone] = open ? [point, before] : [before, point];
        for (let step = 0; step < 4; step += 1) {
          const middle: XY = [(shown[0] + gone[0]) / 2, (shown[1] + gone[1]) / 2];
          if (behind(...middle, height) <= HIDDEN) shown = middle;
          else gone = middle;
        }
        run.push([shown[0], shown[1] * tall - height * lift]);
        if (!open) finish();
      }
      if (open) run.push([point[0], point[1] * tall - height * lift]);
      wasOpen = open;
    });
    finish();
    seen[strong ? "strong" : "fine"] += path;
  }

  const [body, ...tints] = shapes.map(({ upper, lower }) => areaOf([...upper, ...lower.reverse()]));
  return { body, tints, ridge: lineOf(shapes[0].upper) + edges.filter((line) => line.length > 1).map((line) => lineOf(reachOut(line))).join(""), ...seen };
}

// --- The road, the bridge and the route -------------------------------------------------------

export const START: XY = [-221, 10];
export const DESTINATION: XY = [222, 10];

export const BRIDGE = {
  /** Half the bridge's length, the lines of its two sides on the plan, and the middle of its deck. */
  half: 66, back: 110, front: 138, middle: 124,
  /** Height of the deck above the water in the middle, of the arch under it, and half the arch's width. */
  rise: 17, arch: 10.5, archHalf: 33, parapet: 6.5,
} as const;

/** Where the deck's arc passes into the level road, as a share of half its length. */
const TOE = 0.76;
/** An arc in the middle that runs out level at both ends, so road and deck meet without a corner. */
export const deckHeight = (x: number) => {
  const out = Math.min(1, Math.abs(x) / BRIDGE.half);
  return BRIDGE.rise * (out < TOE ? 1 - out ** 2 / TOE : (1 - out) ** 2 / (1 - TOE));
};

const acrossBridge = (steps: number, half: number = BRIDGE.half) => Array.from({ length: steps + 1 }, (_, index) => -half + (2 * half * index) / steps);

/** The way from the start to the destination, along the road and over the middle of the bridge. */
export const routePlan: readonly Place[] = [
  ...curve<Place>([[START[0], START[1], 0], [-196, 11, 0], [-174, 31, 0], [-156, 64, 0], [-128, 78, 0], [-108, 97, 0], [-90, 120, 0], [-BRIDGE.half, BRIDGE.middle, 0]], 6),
  ...acrossBridge(32).slice(1, -1).map((x): Place => [x, BRIDGE.middle, deckHeight(x)]),
  ...curve<Place>([[BRIDGE.half, BRIDGE.middle, 0], [91, 120, 0], [112, 98, 0], [145, 84, 0], [171, 64, 0], [195, 22, 0], [DESTINATION[0], DESTINATION[1], 0]], 6),
];
export const routePoints: readonly XY[] = routePlan.map(([x, y, z]) => onLand(x, y, z));

const routeLengths = routePoints.map((_, index) => (index === 0 ? 0 : Math.hypot(routePoints[index][0] - routePoints[index - 1][0], routePoints[index][1] - routePoints[index - 1][1])));
export const ROUTE_LENGTH = routeLengths.reduce((sum, length) => sum + length, 0);

/** How many times as long as the straight line the route is, measured on the plan and not on the picture. */
export const DETOUR = routePlan.slice(1).reduce((sum, [x, y], index) => sum + Math.hypot(x - routePlan[index][0], y - routePlan[index][1]), 0)
  / Math.hypot(DESTINATION[0] - START[0], DESTINATION[1] - START[1]);

/** The place a share of the way along the route. */
export function alongRoute(share: number): XY {
  let left = Math.min(1, Math.max(0, share)) * ROUTE_LENGTH;
  for (let index = 1; index < routePoints.length; index += 1) {
    if (left <= routeLengths[index]) {
      const t = routeLengths[index] === 0 ? 0 : left / routeLengths[index];
      const [a, b] = [routePoints[index - 1], routePoints[index]];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    left -= routeLengths[index];
  }
  return routePoints[routePoints.length - 1];
}

function drawBridge() {
  const { half, back, front, arch, archHalf, parapet } = BRIDGE;
  const deck = (y: number, above = 0) => acrossBridge(24).map((x) => onLand(x, y, deckHeight(x) + above));
  // Half an ellipse, in even steps of its angle: it leaves the ground upright.
  const underArch = (y: number) => Array.from({ length: 25 }, (_, index) => Math.PI * (1 - index / 24)).map((angle) => onLand(archHalf * Math.cos(angle), y, arch * Math.sin(angle)));
  const posts = (y: number) => acrossBridge(12).slice(1, -1).map((x) => lineOf([onLand(x, y, deckHeight(x)), onLand(x, y, deckHeight(x) + parapet)])).join("");
  // A parapet starts and ends on the ground with the deck.
  const rail = (y: number) => lineOf(acrossBridge(24).map((x) => onLand(x, y, deckHeight(x) + parapet * Math.min(1, (half - Math.abs(x)) / 9))));
  return {
    deck: areaOf([...deck(back), ...deck(front).reverse()]),
    // The side towards the viewer: it stands on both banks and is open where the river runs through.
    side: areaOf([...deck(front), onLand(half, front), onLand(archHalf, front), ...underArch(front).reverse(), onLand(-archHalf, front), onLand(-half, front)]),
    arch: lineOf(underArch(front)),
    backRail: rail(back),
    backPosts: posts(back),
    frontRail: rail(front),
    frontPosts: posts(front),
  };
}

// --- Houses and trees -------------------------------------------------------------------------

interface House {
  readonly at: XY;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  /** The house at the destination. */
  readonly marked?: boolean;
}

export const houses: readonly House[] = [
  { at: [-206, -62], width: 25, depth: 20, height: 43 },
  { at: [-258, -58], width: 32, depth: 23, height: 30 },
  { at: [-178, -36], width: 18, depth: 16, height: 21 },
  { at: [-287, -22], width: 19, depth: 17, height: 17 },
  { at: [203, -60], width: 28, depth: 22, height: 46, marked: true },
  { at: [256, -44], width: 26, depth: 17, height: 25 },
  { at: [170, -36], width: 22, depth: 21, height: 27 },
  { at: [281, -4], width: 19, depth: 18, height: 17 },
];

/** A house's walls run along the edges of the land. */
const ALONG = { x: 0.885, y: (0.885 * LAND.halfDepth) / LAND.halfWidth } as const;
export const houseCorner = ([x, y]: XY, along: number, across: number): XY => [x + (along - across) * ALONG.x, y + (along + across) * ALONG.y];
const WALL_SLOPE = (ALONG.y / ALONG.x) * PLAN_FLAT;

/** One house around its back corner, at its full height: two walls with their windows, and a roof. */
function drawHouse({ width, depth, height }: House) {
  const at = (along: number, across: number, z = 0): XY => {
    const [x, y] = houseCorner([0, 0], along, across);
    return onLand(x, y, z);
  };
  const storeys = Array.from({ length: Math.max(1, Math.floor((height - 5) / 9)) }, (_, index) => 8 + index * 9);
  // Windows are short level dashes along a wall, the same number on every storey.
  const windows = (length: number, wall: (along: number, z: number) => XY) => {
    const count = Math.max(2, Math.floor((length - 5) / 7));
    const pitch = length / count;
    return storeys.flatMap((z) => Array.from({ length: count }, (_, index) => lineOf([wall((index + 0.28) * pitch, z), wall((index + 0.72) * pitch, z)]))).join("");
  };
  const inset = Math.min(width, depth) * 0.2;
  return {
    left: { wall: areaOf([at(0, depth), at(width, depth), at(width, depth, height), at(0, depth, height)]), windows: windows(width, (along, z) => at(along, depth, z)) },
    right: { wall: areaOf([at(width, depth), at(width, 0), at(width, 0, height), at(width, depth, height)]), windows: windows(depth, (across, z) => at(width, across, z)) },
    roof: areaOf([at(0, 0, height), at(width, 0, height), at(width, depth, height), at(0, depth, height)]),
    // A flat roof with a low edge around it; the smallest houses go without.
    roofEdge: width < 22 ? "" : areaOf([at(inset, inset, height), at(width - inset, inset, height), at(width - inset, depth - inset, height), at(inset, depth - inset, height)]),
    // Where each wall meets the ground at its left end: the line it grows from.
    feet: { left: at(0, depth), right: at(width, depth) },
  };
}

/** Transforms of a house's parts at a share of its height. A wall is pressed flat towards the ground it stands on. */
export function raiseHouse(index: number, share: number) {
  const { height } = houses[index];
  const { feet } = houseDrawings[index];
  const press = ([x, y]: XY, slope: number) => {
    const rest = 1 - share;
    return `matrix(1 ${round3(slope * rest)} 0 ${round3(share)} 0 ${round3((y - x * slope) * rest)})`;
  };
  return { left: press(feet.left, WALL_SLOPE), right: press(feet.right, -WALL_SLOPE), roof: `translate(0 ${round3(height * (1 - share))})` };
}
const round3 = (value: number) => Math.round(value * 1000) / 1000;
const houseDrawings = houses.map(drawHouse);

interface Tree {
  readonly at: XY;
  readonly height: number;
  /** A small drawing leaves this one out. */
  readonly extra?: boolean;
}

export const trees: readonly Tree[] = [
  { at: [-318, 16], height: 20 }, { at: [-276, 42], height: 18, extra: true }, { at: [-248, 62], height: 21 }, { at: [-206, 84], height: 20 },
  { at: [-190, 100], height: 15, extra: true }, { at: [-94, 48], height: 18 }, { at: [-72, 58], height: 14, extra: true }, { at: [-148, 122], height: 20 },
  { at: [-122, 146], height: 16, extra: true }, { at: [-84, 172], height: 19 }, { at: [-64, 184], height: 15, extra: true }, { at: [62, 176], height: 19 },
  { at: [80, 164], height: 15, extra: true }, { at: [136, 138], height: 20 }, { at: [158, 130], height: 16, extra: true }, { at: [106, 2], height: 18 },
  { at: [128, 42], height: 15, extra: true }, { at: [216, 88], height: 19 }, { at: [237, 72], height: 16, extra: true }, { at: [262, 56], height: 20 },
  { at: [318, 12], height: 17 },
];

/** A fir of 20 units: a trunk and two tiers, wide enough to be told from an arrow. */
const TREE_SIZE = 20;
const FIR = "M-.9 0V-4.2H-6L-2.7 -10.4H-4.5L0 -20L4.5 -10.4H2.7L6 -4.2H.9V0Z";
export const treeTransform = (index: number, tall: number, share: number) => {
  const { at: [x, y], height } = trees[index];
  return `translate(${x} ${tenth(y * tall)}) scale(${round3((height / TREE_SIZE) * share)})`;
};

/** Houses and trees in the order they are drawn in, by how far to the front they stand. */
export function standingOrder(): { kind: "house" | "tree"; index: number }[] {
  const waiting = [
    ...houses.map(({ at, width, depth }, index) => ({ kind: "house" as const, index, front: at[1] + ((width + depth) * ALONG.y) / 2 })),
    ...trees.map(({ at }, index) => ({ kind: "tree" as const, index, front: at[1] })),
  ];
  const order: { kind: "house" | "tree"; index: number }[] = [];
  while (waiting.length > 0) {
    const next = waiting.reduce((back, item, at) => (item.front < waiting[back].front ? at : back), 0);
    const [{ kind, index }] = waiting.splice(next, 1);
    order.push({ kind, index });
  }
  return order;
}

// --- Everything that never changes ------------------------------------------------------------

/** How far in front of the bridge its shade on the water has faded, on the plan. */
export const SHADE = 32;

export function drawValley() {
  const { halfWidth, halfDepth } = LAND;
  const corner = halfDepth * PLAN_FLAT;
  const left = alongRiver(-1);
  const right = alongRiver(1);
  /** Lines of a map sheet, parallel to the land's edges. */
  const sheet = [-0.25, 0, 0.25].map((share) => {
    const [x, y] = [share * halfWidth, share * corner];
    return `M${tenth(x - halfWidth / 2)} ${tenth(y + corner / 2)}L${tenth(x + halfWidth / 2)} ${tenth(y - corner / 2)}M${tenth(x - halfWidth / 2)} ${tenth(-y - corner / 2)}L${tenth(x + halfWidth / 2)} ${tenth(-y + corner / 2)}`;
  }).join("");
  /** A bank from under the bridge to where its shade on the water has faded, cut level at both ends. */
  const shaded = (bank: readonly XY[]) => {
    const [from, to] = [BRIDGE.middle, BRIDGE.front + SHADE];
    const cut = (planY: number): XY => {
      const next = bank.findIndex(([, y]) => y >= planY);
      const [[ax, ay], [bx, by]] = [bank[next - 1], bank[next]];
      return [ax + ((bx - ax) * (planY - ay)) / (by - ay), planY];
    };
    return [cut(from), ...bank.filter(([, y]) => y > from && y < to), cut(to)];
  };
  const road = routePlan.map(([x, y]): XY => [x, y * PLAN_FLAT]);
  return {
    land: `M${-halfWidth} 0L0 ${-corner}L${halfWidth} 0L0 ${corner}Z`,
    sheet,
    water: areaOf(flat([...left, ...[...right].reverse()])),
    banks: lineOf(flat(left)) + lineOf(flat(right)),
    // The bank on the far side of the light throws a narrow shade on the water.
    bankShade: lineOf(flat(alongRiver(-0.84))),
    ripples: ripples(),
    lowland: lowland(),
    bridgeShade: areaOf(flat([...shaded(left), ...shaded(right).reverse()])),
    // The road ends at the bridge on either side; the deck carries it over the water.
    road: [lineOf(road.filter(([x]) => x <= -BRIDGE.half + 1)), lineOf(road.filter(([x]) => x >= BRIDGE.half - 1))].join(""),
    bridge: drawBridge(),
    route: lineOf(routePoints),
    houses: houseDrawings,
    tree: FIR,
  };
}

let mountains: readonly Mountain[] | undefined;
let last: { tall: number; lift: number; frames: readonly MountainFrame[] } | undefined;
/** Both mountains at one moment of their rise. Asked again for the same moment, it gives back the last answer. */
export function drawMountains(tall: number, lift: number): readonly MountainFrame[] {
  mountains ??= terrains.map((relief) => {
    const contours = contoursOf(relief);
    return { terrain: relief, contours, areas: [0, ...TINTS].map((height) => ({ height, edges: edgesAbove(relief, height), ends: endsOf(contours, height) })) };
  });
  if (last?.tall !== tall || last.lift !== lift) last = { tall, lift, frames: mountains.map((mountain) => drawMountain(mountain, tall, lift)) };
  return last.frames;
}

/** Outline of a mountain's foot on the plan, for a check that nothing else stands on it. */
export const mountainFeet = (): readonly XY[][] => terrains.map((relief) => contourLines(relief.heights, 0)[0].map(([column, row]): XY => [relief.x + column * RELIEF_STEP, relief.y + row * RELIEF_STEP]));
