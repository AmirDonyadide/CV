import type { XY } from "../../geometry/polygon.ts";
import { CELL, GROUND, cellCentre, type Cell } from "./valley.geometry.ts";

// The story of the map as a function of one value from 0 to 1, and the view it is seen in.
//
// The ground is always seen from straight above, with north up. The story begins close to one cell: the layers
// come to lie on each other around it, the classes spread from it, and then the view draws back until the whole
// map is in the picture. So a point of the picture is a point of the ground at every moment.

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const ease = (value: number) => value * value * (3 - 2 * value);
const between = (from: number, to: number, value: number) => ease(clamp((value - from) / (to - from)));

/** Shares of the story: where the layers come to lie on each other, where the classes spread, and where the view draws back. */
export const ALIGN = { from: 0, to: 0.15 } as const;
export const SPREAD = { from: 0.21, to: 0.49 } as const;
export const ZOOM = { from: 0.55, to: 0.86 } as const;

/** The three steps: what each one shows when it has arrived, as a place in the story. */
export const STEP_STOPS = [0.17, 0.52, 1] as const;
/** Where the second and the third step begin: with the first classes, and half way out to the map. */
const STEP_STARTS = [0.2, 0.69] as const;
export type StepIndex = 0 | 1 | 2;
export const stepAt = (progress: number): StepIndex => (progress < STEP_STARTS[0] ? 0 : progress < STEP_STARTS[1] ? 1 : 2);
/** How far a step has been played, for the line over its text. */
export function stepShare(progress: number, step: StepIndex): number {
  const [from, to] = [[0, STEP_STARTS[0]], STEP_STARTS, [STEP_STARTS[1], ZOOM.to]][step];
  return clamp((progress - from) / (to - from));
}
/** Where the story stands when its picture has come up to its place in the window: the layers lie on each other, as its first step says. */
const IN_PLACE = STEP_STOPS[0];
/** The share of the hold the story is told in. The rest belongs to the finished map: it has to be noticed and used there. */
const TOLD = 0.95;
/**
 * The story from the scroll position. The layers align while the picture comes up (`risen`, 0 to 1), where a visitor
 * already looks at it, so the hold (`held`, 0 to 1) is left for the classes and for the way out to the map.
 */
export const storyAt = (risen: number, held: number) => (held > 0 ? IN_PLACE + (1 - IN_PLACE) * clamp(held / TOLD) : IN_PLACE * clamp(risen));
/** The share of the hold at which the story stands at `progress`: 0 for anything that is shown before the hold begins. */
export const heldFor = (progress: number) => clamp((progress - IN_PLACE) / (1 - IN_PLACE)) * TOLD;
/** From here on the whole map is in the picture, and its cells can be chosen. */
export const isMap = (progress: number) => progress >= ZOOM.to;

/** How far a layer still lies beside its place, in cells: 1 when the story starts and 0 once the layers are aligned. */
export const layerOffset = (progress: number) => 1 - between(ALIGN.from, ALIGN.to, progress);

/** Pixels kept free around the map: at the top and on the left stand the numbers of its columns and rows. */
export const MARGIN = { top: 18, right: 1, bottom: 1, left: 25 } as const;

interface Frame { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }

export interface View {
  /** Pixels per unit of the ground. */
  readonly scale: number;
  /** Position on the page of a point of the ground. */
  readonly x: (x: number) => number;
  readonly y: (y: number) => number;
  /** The part of the picture the map fills. */
  readonly frame: Frame;
  /** Share of the way from the first view to the whole map. */
  readonly out: number;
}

/** Pixels a cell measures in the first view: large enough to see the lines that run through it, with a few cells around it. */
const closeCell = (width: number, height: number) => Math.min(clamp(width / 13, 38, 72), height / 4.6);

/** The view at a moment of the story, in a picture of `width` by `height` pixels, around the marked cell. */
export function viewAt(progress: number, width: number, height: number, cell: Cell): View {
  const area: Frame = { left: MARGIN.left, top: MARGIN.top, right: width - MARGIN.right, bottom: height - MARGIN.bottom };
  const middle: XY = [(area.left + area.right) / 2, (area.top + area.bottom) / 2];
  const [cellX, cellY] = cellCentre(cell);
  const whole = Math.min((area.right - area.left) / (2 * GROUND.halfWidth), (area.bottom - area.top) / (2 * GROUND.halfDepth));
  const close = Math.max(closeCell(width, height) / CELL, whole);

  // The cell starts in the middle, a little low because its label stands over it, and never so far that the ground ends inside the picture.
  const start = (at: number, wanted: number, half: number, low: number, high: number) => clamp(wanted, high - (half - at) * close, low + (half + at) * close);
  const from: XY = [
    start(cellX, middle[0], GROUND.halfWidth, area.left, area.right),
    start(cellY, middle[1] + (area.bottom - area.top) * 0.08, GROUND.halfDepth, area.top, area.bottom),
  ];
  const to: XY = [middle[0] + cellX * whole, middle[1] + cellY * whole];

  const out = between(ZOOM.from, ZOOM.to, progress);
  // Each step of the way out makes the ground smaller by the same factor. The cell moves along with the scale: seen
  // from the page the ground then grows and shrinks around one fixed point, and its edges come in from outside.
  const scale = out === 1 ? whole : close ** (1 - out) * whole ** out;
  const near = close === whole ? 0 : (scale - whole) / (close - whole);
  const at: XY = [to[0] + (from[0] - to[0]) * near, to[1] + (from[1] - to[1]) * near];
  const x = (value: number) => at[0] + (value - cellX) * scale;
  const y = (value: number) => at[1] + (value - cellY) * scale;
  return {
    scale,
    x,
    y,
    out,
    frame: {
      left: Math.max(area.left, x(-GROUND.halfWidth)), top: Math.max(area.top, y(-GROUND.halfDepth)),
      right: Math.min(area.right, x(GROUND.halfWidth)), bottom: Math.min(area.bottom, y(GROUND.halfDepth)),
    },
  };
}

/** Where the middle of a cell stands in the picture. */
export const middleOf = ({ x, y }: Pick<View, "x" | "y">, cell: Cell) => ({ x: x(cellCentre(cell)[0]), y: y(cellCentre(cell)[1]) });

/** The point of the ground under a point of the picture: `viewAt` backwards. */
export const groundAt = ({ scale, x, y }: View, pageX: number, pageY: number) => ({ x: (pageX - x(0)) / scale, y: (pageY - y(0)) / scale });

/** Width of the edge of the spreading layer, in cells. */
const FRONT = 1.6;
/** Cells the layer has spread when the first view is full of it, and the share of its time that takes. The rest is covered out of sight. */
const VISIBLE = { cells: 9.5, share: 0.8 } as const;
/** How much of its class a cell shows, `distance` cells away from the marked one. */
export function classShown(progress: number, distance: number): number {
  const time = clamp((progress - SPREAD.from) / (SPREAD.to - SPREAD.from));
  const farthest = Math.hypot((2 * GROUND.halfWidth) / CELL, (2 * GROUND.halfDepth) / CELL) + FRONT;
  const reach = (time / VISIBLE.share) * VISIBLE.cells + farthest * ease(clamp((time - VISIBLE.share * 0.9) / (1 - VISIBLE.share * 0.9)));
  return clamp((reach - distance) / FRONT);
}

/** The scale bar: as many whole cells as make a length that can be read. */
export function scaleBar({ scale }: View): { cells: number; width: number } {
  const cells = [1, 2, 5, 10].find((count) => count * CELL * scale >= 52) ?? 10;
  return { cells, width: cells * CELL * scale };
}
