import { BLOCK_BASE, CELL, GROUND, SUMMIT, cellCentre, heightAt, type Cell } from "./valley.geometry.ts";

// The story of the valley as a function of one value from 0 to 1, and the camera that looks at it.
//
// The camera is a real one, only without perspective: it looks at the ground from the south-east at a low
// angle, then climbs until it looks straight down and turns until north is up. Seen from there heights no
// longer show, so the relief becomes a map by itself, and a cell never leaves its place on the ground.

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);
const between = (from: number, to: number, value: number) => ease(clamp((value - from) / (to - from)));

/** Shares of the story: where the classes start to spread and have covered the ground, and where the camera moves and arrives. */
export const SPREAD = { from: 0.06, to: 0.42 } as const;
export const CLIMB = { from: 0.49, to: 0.83 } as const;

/** The three steps: what each one shows when it has arrived, as a place in the story. */
export const STEP_STOPS = [0, 0.45, 1] as const;
/** Where the second and the third step begin: with the first classes, and half way up to the map. */
const STEP_STARTS = [0.1, 0.67] as const;
export type StepIndex = 0 | 1 | 2;
export const stepAt = (progress: number): StepIndex => (progress < STEP_STARTS[0] ? 0 : progress < STEP_STARTS[1] ? 1 : 2);
/** How far a step has been played, for the line over its text. */
export function stepShare(progress: number, step: StepIndex): number {
  const [from, to] = [[0, STEP_STARTS[0]], STEP_STARTS, [STEP_STARTS[1], CLIMB.to]][step];
  return clamp((progress - from) / (to - from));
}
/** From here on the valley is a map: a point of the picture is a point of the ground. */
export const isMap = (progress: number) => progress >= CLIMB.to;

/** The angle by which the ground is turned, and the angle from which it is seen: a quarter turn is straight from above. */
const TURN = 0.56;
const LOW = 0.56;

export interface View {
  /** Position on the page of a point of the ground. */
  readonly x: (x: number, y: number) => number;
  readonly y: (x: number, y: number, z: number) => number;
  /** Pixels per unit of the ground. */
  readonly scale: number;
  /** Where the middle of the ground stands on the page. */
  readonly middle: number;
  /** How much of a height still shows: 0 on the map. */
  readonly rise: number;
  /** Share of the way from the relief to the map. */
  readonly flat: number;
  /** The way from a point of the ground to the viewer: one step along the ground, and how far the line of sight climbs on it. */
  readonly toViewer: { readonly x: number; readonly y: number; readonly climb: number };
}

/** Points that can stand out furthest above the middle of the picture: the two far corners of the ground and the summit. */
const FAR_POINTS = [
  [-GROUND.halfWidth, -GROUND.halfDepth, heightAt(-GROUND.halfWidth, -GROUND.halfDepth)],
  [GROUND.halfWidth, -GROUND.halfDepth, heightAt(GROUND.halfWidth, -GROUND.halfDepth)],
  [...SUMMIT.place, SUMMIT.height],
] as const;
/** The greatest of a few lengths, without the kink where one takes over from another. */
const greatest = (...lengths: number[]) => lengths.reduce((sum, length) => sum + Math.max(0, length) ** 36, 0) ** (1 / 36);

/**
 * The camera at a moment of the story, for a picture of `width` by `height` pixels with `margin` left free
 * around the ground. It always holds the whole valley: on its way up it draws back a little and comes closer again.
 */
export function viewAt(progress: number, width: number, height: number, margin = 1): View {
  const flat = between(CLIMB.from, CLIMB.to, progress);
  const [turn, tilt] = [TURN * (1 - flat), LOW + (Math.PI / 2 - LOW) * flat];
  const [across, down, look] = [Math.cos(turn), Math.sin(turn), Math.sin(tilt)];
  const rise = flat === 1 ? 0 : Math.cos(tilt);

  // The space the ground takes up per unit of scale: to either side, and above and below its middle.
  const side = GROUND.halfWidth * across + GROUND.halfDepth * down;
  const above = greatest(...FAR_POINTS.map(([x, y, z]) => z * rise - (down * x + across * y) * look));
  const below = (GROUND.halfWidth * down + GROUND.halfDepth * across) * look - BLOCK_BASE * rise;
  const scale = 1 / greatest((2 * side) / (width - 2 * margin), (above + below) / (height - 2 * margin));
  const middle = height / 2 + ((above - below) / 2) * scale;
  return {
    x: (x, y) => width / 2 + (across * x - down * y) * scale,
    y: (x, y, z) => middle + ((down * x + across * y) * look - z * rise) * scale,
    scale,
    middle,
    rise,
    flat,
    toViewer: { x: down, y: across, climb: rise === 0 ? Infinity : look / rise },
  };
}

/** Whether a hill stands between a cell and the viewer. */
export function isHidden({ toViewer }: View, cell: Cell): boolean {
  const [x, y, z] = cellCentre(cell);
  if (toViewer.climb === Infinity) return false;
  // Past the summit's height nothing can be in the way any more.
  for (let way = CELL; z + way * toViewer.climb < SUMMIT.height; way += CELL / 2) {
    const [towardsX, towardsY] = [x + toViewer.x * way, y + toViewer.y * way];
    if (towardsX > GROUND.halfWidth || towardsY > GROUND.halfDepth) return false;
    if (heightAt(towardsX, towardsY) > z + way * toViewer.climb + CELL * 0.08) return true;
  }
  return false;
}

/** The point of the ground under a point of the picture, once the valley is a map. */
export const groundAt = ({ scale, middle }: View, width: number, pageX: number, pageY: number) => ({
  x: (pageX - width / 2) / scale,
  y: (pageY - middle) / scale,
});

/** Width of the edge of the spreading layer, as a share of the ground's length. */
const FRONT = 0.1;
/** How much of its class a cell shows at a distance from the followed cell, both as shares of the longest distance. */
export function classShown(progress: number, distance: number): number {
  const reach = between(SPREAD.from, SPREAD.to, progress) * (1 + FRONT);
  return clamp((reach - distance) / FRONT);
}
